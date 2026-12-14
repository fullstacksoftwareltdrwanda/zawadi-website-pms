import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdminRead, throwValidationError } from '@/lib/access'
import { computePriceRwf } from '@/lib/currency'
import { isValidVirtualTourUrl } from '@/lib/validators'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

export const Properties: CollectionConfig = {
  slug: 'properties',
  admin: {
    useAsTitle: 'title',
    group: 'Properties',
    defaultColumns: ['reference', 'title', 'listingCategory', 'status', 'priceRwf', 'published'],
  },
  access: {
    read: publishedOrAdminRead({
      and: [
        { published: { equals: true } },
        { status: { not_equals: 'inactive' } },
      ],
    }),
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      async ({ data, req, operation, originalDoc }) => {
        if (!data) return data

        // 1. Unique reference ZH-0001 generated safely from highest current suffix
        if (operation === 'create' && !data.reference) {
          const latest = await req.payload.find({
            collection: 'properties',
            sort: '-reference',
            limit: 1,
            depth: 0,
            overrideAccess: true,
          })
          const lastRef = latest.docs[0]?.reference || 'ZH-0000'
          const lastNum = Number.parseInt(String(lastRef).replace(/^ZH-/i, ''), 10) || 0
          data.reference = `ZH-${String(lastNum + 1).padStart(4, '0')}`
        }

        // 2. Auto slug from English title if empty
        if (!data.slug && data.title) {
          const titleStr =
            typeof data.title === 'string'
              ? data.title
              : (data.title as any)?.en || 'property'
          const baseSlug = titleStr
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '') || 'property'

          let candidate = baseSlug
          let suffix = 2
          while (true) {
            const exists = await req.payload.find({
              collection: 'properties',
              where: {
                and: [
                  { slug: { equals: candidate } },
                  ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
                ],
              },
              limit: 1,
              depth: 0,
              overrideAccess: true,
            })
            if (exists.totalDocs === 0) break
            candidate = `${baseSlug}-${suffix++}`
          }
          data.slug = candidate
        }

        // 3. Enforce pricePeriod rules (Section 7.5: Sale and land use total; Rent uses monthly or yearly)
        const category = data.listingCategory || originalDoc?.listingCategory
        const propType = data.propertyType || originalDoc?.propertyType
        const period = data.pricePeriod || originalDoc?.pricePeriod
        if ((category === 'sale' || propType === 'land') && period !== 'total') {
          data.pricePeriod = 'total'
        } else if (category === 'rent' && propType !== 'land' && period === 'total') {
          throwValidationError(
            'properties',
            'pricePeriod',
            'Rental properties must use a monthly or yearly price period.',
            req
          )
        }

        // 4. Plot size required for land
        const plotSize = data.plotSizeSqm ?? originalDoc?.plotSizeSqm
        if (propType === 'land' && (!plotSize || Number(plotSize) <= 0)) {
          throwValidationError(
            'properties',
            'plotSizeSqm',
            'Plot size (sq m) is required for land properties.',
            req
          )
        }

        // 5. Sector must belong to chosen district
        const districtId =
          typeof (data.district ?? originalDoc?.district) === 'object'
            ? (data.district ?? originalDoc?.district)?.id
            : data.district ?? originalDoc?.district
        const sectorId =
          typeof (data.sector ?? originalDoc?.sector) === 'object'
            ? (data.sector ?? originalDoc?.sector)?.id
            : data.sector ?? originalDoc?.sector

        if (sectorId && districtId) {
          const sectorDoc = await req.payload
            .findByID({
              collection: 'locations',
              id: sectorId,
              depth: 0,
              overrideAccess: true,
            })
            .catch(() => null)
          const parentId =
            typeof sectorDoc?.parent === 'object' ? sectorDoc?.parent?.id : sectorDoc?.parent
          if (sectorDoc && String(parentId) !== String(districtId)) {
            throwValidationError(
              'properties',
              'sector',
              'Selected sector must belong to the chosen district.',
              req
            )
          }
        }

        // 6. Virtual tour URL whitelist
        if (data.virtualTourUrl && !isValidVirtualTourUrl(data.virtualTourUrl)) {
          throwValidationError(
            'properties',
            'virtualTourUrl',
            'Virtual tour link must start with https:// and use youtube.com, youtu.be, vimeo.com, or my.matterport.com.',
            req
          )
        }

        // 7. Compute priceRwf
        const settings = await req.payload.findGlobal({ slug: 'settings', overrideAccess: true })
        const rate = (settings as any)?.rwfPerUsd || 1400
        const priceVal = data.price ?? originalDoc?.price ?? 0
        const currencyVal = (data.currency ?? originalDoc?.currency ?? 'RWF') as 'RWF' | 'USD'
        data.priceRwf = computePriceRwf(priceVal, currencyVal, rate)

        // 8. Enforce at least one photo before publishing
        const gallery = data.gallery ?? originalDoc?.gallery
        const isPublished = data.published ?? originalDoc?.published
        if (isPublished && (!Array.isArray(gallery) || gallery.length === 0)) {
          throwValidationError(
            'properties',
            'gallery',
            'A property cannot be published without at least one photo in the gallery.',
            req
          )
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, req, operation, context }) => {
        if (context?.skipAudit) return
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: operation === 'create' ? 'create' : 'update',
          collection: 'properties',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} property ${doc.reference} (${doc.status})`,
        })
        safeRevalidateTags(CACHE_TAGS.properties)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'properties',
          documentId: doc.id,
          summary: `Deleted property ${doc.reference}`,
        })
        safeRevalidateTags(CACHE_TAGS.properties)
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Basics',
          description: 'Title, listing category, property type, and live visibility status.',
          fields: [
            {
              name: 'title',
              type: 'text',
              localized: true,
              required: true,
              admin: {
                description: 'Required in English; use the locale switch at the top to add French.',
              },
            },
            {
              name: 'slug',
              type: 'text',
              required: true,
              unique: true,
              index: true,
              admin: {
                description: 'Auto-generated from English title if left blank.',
              },
            },
            {
              name: 'reference',
              type: 'text',
              required: true,
              unique: true,
              index: true,
              admin: {
                readOnly: true,
                description: 'Unique ZAWADI HOMES reference code generated automatically.',
              },
            },
            {
              name: 'listingCategory',
              type: 'select',
              required: true,
              options: [
                { label: 'For Sale', value: 'sale' },
                { label: 'For Rent', value: 'rent' },
              ],
            },
            {
              name: 'propertyType',
              type: 'select',
              required: true,
              options: [
                { label: 'House', value: 'house' },
                { label: 'Apartment', value: 'apartment' },
                { label: 'Studio', value: 'studio' },
                { label: 'Office', value: 'office' },
                { label: 'Commercial Store', value: 'commercial' },
                { label: 'Land', value: 'land' },
              ],
            },
            {
              name: 'status',
              type: 'select',
              required: true,
              defaultValue: 'available',
              options: [
                { label: 'Available', value: 'available' },
                { label: 'Reserved', value: 'reserved' },
                { label: 'Occupied', value: 'occupied' },
                { label: 'Under Construction', value: 'under_construction' },
                { label: 'Sold', value: 'sold' },
                { label: 'Inactive', value: 'inactive' },
              ],
              admin: {
                description:
                  'Search shows Available, Reserved, and Under Construction. Sold and Occupied show a notice by direct link only.',
              },
            },
          ],
        },
        {
          label: 'Price & Fees',
          description: 'Base price, currency, billing period, and transparent visit/booking fees.',
          fields: [
            {
              name: 'price',
              type: 'number',
              required: true,
              min: 1,
            },
            {
              name: 'currency',
              type: 'select',
              required: true,
              defaultValue: 'RWF',
              options: [
                { label: 'RWF', value: 'RWF' },
                { label: 'USD', value: 'USD' },
              ],
            },
            {
              name: 'pricePeriod',
              type: 'select',
              required: true,
              defaultValue: 'total',
              options: [
                { label: 'Total', value: 'total' },
                { label: 'Monthly', value: 'monthly' },
                { label: 'Yearly', value: 'yearly' },
              ],
              admin: {
                description: 'Sale and Land properties always use Total; Rentals use Monthly or Yearly.',
              },
            },
            {
              name: 'priceRwf',
              type: 'number',
              index: true,
              admin: {
                readOnly: true,
                description: 'Computed automatically from price, currency, and Settings rate.',
              },
            },
            {
              name: 'visitFee',
              type: 'number',
              defaultValue: 0,
              min: 0,
              admin: {
                description: 'Set 0 to show "No visit fee".',
              },
            },
            {
              name: 'bookingFee',
              type: 'number',
              defaultValue: 0,
              min: 0,
              admin: {
                description: 'Set 0 to show "No booking fee".',
              },
            },
            {
              name: 'feeCurrency',
              type: 'select',
              defaultValue: 'RWF',
              options: [
                { label: 'RWF', value: 'RWF' },
                { label: 'USD', value: 'USD' },
              ],
            },
          ],
        },
        {
          label: 'Location',
          description: 'District, optional sector, and Google Maps coordinates.',
          fields: [
            {
              name: 'district',
              type: 'relationship',
              relationTo: 'locations',
              filterOptions: { level: { equals: 'district' } },
              required: true,
            },
            {
              name: 'sector',
              type: 'relationship',
              relationTo: 'locations',
              filterOptions: { level: { equals: 'sector' } },
            },
            {
              name: 'latitude',
              type: 'number',
              admin: {
                description: 'Right-click the spot on Google Maps and copy the two numbers.',
              },
            },
            {
              name: 'longitude',
              type: 'number',
              admin: {
                description: 'Right-click the spot on Google Maps and copy the two numbers.',
              },
            },
          ],
        },
        {
          label: 'Details',
          description: 'Property dimensions, rooms, amenities, and optional linked development.',
          fields: [
            {
              name: 'plotSizeSqm',
              type: 'number',
              admin: {
                condition: (data) => data.propertyType === 'land',
                description: 'Required for Land listings (area in square metres).',
              },
            },
            {
              name: 'bedrooms',
              type: 'number',
              admin: {
                condition: (data) => ['house', 'apartment', 'studio'].includes(data.propertyType),
              },
            },
            {
              name: 'bathrooms',
              type: 'number',
              admin: {
                condition: (data) => ['house', 'apartment', 'studio'].includes(data.propertyType),
              },
            },
            {
              name: 'features',
              type: 'relationship',
              relationTo: 'features',
              hasMany: true,
            },
            {
              name: 'development',
              type: 'relationship',
              relationTo: 'developments',
            },
          ],
        },
        {
          label: 'Photos',
          description:
            'Upload property photos. The first photo is the cover; all property photos receive the ZAWADI HOMES watermark.',
          fields: [
            {
              name: 'gallery',
              type: 'array',
              required: true,
              admin: {
                description:
                  'First photo serves as the cover. At least one photo is required before publishing.',
              },
              fields: [
                {
                  name: 'photo',
                  type: 'upload',
                  relationTo: 'media',
                  filterOptions: { usage: { equals: 'property' } },
                  required: true,
                },
              ],
            },
          ],
        },
        {
          label: 'Description & Tour',
          description: 'Property narrative (English and French) and optional virtual walkthrough embed.',
          fields: [
            {
              name: 'description',
              type: 'textarea',
              localized: true,
              required: true,
            },
            {
              name: 'virtualTourUrl',
              type: 'text',
              admin: {
                description:
                  'Optional https:// link from youtube.com, youtu.be, vimeo.com, or my.matterport.com.',
              },
            },
          ],
        },
        {
          label: 'Publish',
          description: 'Control live visibility, featured placement, private owner link, and search SEO.',
          fields: [
            {
              name: 'featured',
              type: 'checkbox',
              defaultValue: false,
            },
            {
              name: 'published',
              type: 'checkbox',
              defaultValue: false,
              index: true,
              admin: {
                description: 'Only published properties appear on the public website.',
              },
            },
            {
              name: 'owner',
              type: 'relationship',
              relationTo: 'owners',
              access: {
                read: isAdmin,
                update: isAdmin,
              },
              admin: {
                description: 'Private landlord reference (admin only).',
              },
            },
            {
              name: 'seoTitle',
              type: 'text',
              localized: true,
            },
            {
              name: 'seoDescription',
              type: 'text',
              localized: true,
            },
          ],
        },
      ],
    },
  ],
}
