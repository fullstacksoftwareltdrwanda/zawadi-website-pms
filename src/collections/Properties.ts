import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdminRead, throwValidationError } from '@/lib/access'
import { computePriceRwf } from '@/lib/currency'
import { isValidVirtualTourUrl } from '@/lib/validators'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'
import { filterSectorsByDistrict, resolveUniqueSlug } from '@/lib/admin-helpers'

export const Properties: CollectionConfig = {
  slug: 'properties',
  labels: {
    singular: 'Property',
    plural: 'Properties',
  },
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
        const autoSlug = await resolveUniqueSlug({
          payload: req.payload,
          collection: 'properties',
          incomingSlug: data.slug,
          existingSlug: originalDoc?.slug,
          sourceValue: data.title ?? originalDoc?.title,
          fallback: 'property',
          excludeId: originalDoc?.id,
        })
        if (autoSlug) {
          data.slug = autoSlug
        }

        // 3. Enforce pricePeriod rules cleanly (Sale/Land -> total; Rent -> monthly/yearly)
        const category = data.listingCategory || originalDoc?.listingCategory
        const propType = data.propertyType || originalDoc?.propertyType
        const period = data.pricePeriod || originalDoc?.pricePeriod
        if ((category === 'sale' || propType === 'land') && period !== 'total') {
          data.pricePeriod = 'total'
        } else if (category === 'rent' && propType !== 'land' && (!period || period === 'total')) {
          data.pricePeriod = 'monthly'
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

        // 7. Compute priceRwf & apply defaultVisitFee from Settings on create if unset
        const settings = await req.payload.findGlobal({ slug: 'settings', overrideAccess: true })
        const rate = (settings as any)?.rwfPerUsd || 1400
        const priceVal = data.price ?? originalDoc?.price ?? 0
        const currencyVal = (data.currency ?? originalDoc?.currency ?? 'RWF') as 'RWF' | 'USD'
        data.priceRwf = computePriceRwf(priceVal, currencyVal, rate)

        if (operation === 'create' && (data.visitFee === undefined || data.visitFee === null)) {
          const defaultFee = Number((settings as any)?.defaultVisitFee)
          if (Number.isFinite(defaultFee) && defaultFee >= 0) {
            data.visitFee = defaultFee
          }
        }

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
      name: 'contentLanguage',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/AdminLocaleTabs',
        },
      },
    },
    {
      type: 'collapsible',
      label: '1. Essentials & price',
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          name: 'title',
          label: 'Property title',
          type: 'text',
          localized: true,
          required: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'listingCategory',
              label: 'Listing type',
              type: 'select',
              required: true,
              options: [
                { label: 'For Sale', value: 'sale' },
                { label: 'For Rent', value: 'rent' },
              ],
            },
            {
              name: 'propertyType',
              label: 'Property type',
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
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'price',
              label: 'Price',
              type: 'number',
              required: true,
              min: 1,
            },
            {
              name: 'currency',
              label: 'Currency',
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
              label: 'Billing period',
              type: 'select',
              required: true,
              defaultValue: 'total',
              options: [
                { label: 'Total', value: 'total' },
                { label: 'Monthly', value: 'monthly' },
                { label: 'Yearly', value: 'yearly' },
              ],
              admin: {
                condition: (data) =>
                  data.listingCategory === 'rent' && data.propertyType !== 'land',
              },
            },
          ],
        },
        {
          name: 'description',
          label: 'Description',
          type: 'textarea',
          localized: true,
          required: true,
        },
        {
          type: 'collapsible',
          label: 'Visit & booking fees (optional)',
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'visitFee',
                  label: 'Visit fee',
                  type: 'number',
                  defaultValue: 0,
                  min: 0,
                },
                {
                  name: 'bookingFee',
                  label: 'Booking fee',
                  type: 'number',
                  defaultValue: 0,
                  min: 0,
                },
                {
                  name: 'feeCurrency',
                  label: 'Fee currency',
                  type: 'select',
                  defaultValue: 'RWF',
                  options: [
                    { label: 'RWF', value: 'RWF' },
                    { label: 'USD', value: 'USD' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: '2. Photos & video',
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          name: 'gallery',
          label: 'Property photos',
          type: 'array',
          labels: {
            singular: 'Photo',
            plural: 'Photos',
          },
          admin: {
            description: 'First photo is used as cover image (watermarked automatically).',
          },
          fields: [
            {
              name: 'photo',
              label: 'Photo',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { usage: { equals: 'property' } },
              required: true,
            },
          ],
        },
        {
          name: 'virtualTourUrl',
          label: 'Virtual tour / video link (optional)',
          type: 'text',
        },
      ],
    },
    {
      type: 'collapsible',
      label: '3. Location & specifications',
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'district',
              label: 'District',
              type: 'relationship',
              relationTo: 'locations',
              filterOptions: { level: { equals: 'district' } },
              required: true,
            },
            {
              name: 'sector',
              label: 'Sector (optional)',
              type: 'relationship',
              relationTo: 'locations',
              filterOptions: filterSectorsByDistrict,
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'plotSizeSqm',
              label: 'Area / Plot size (m²)',
              type: 'number',
            },
            {
              name: 'bedrooms',
              label: 'Bedrooms',
              type: 'number',
              admin: {
                condition: (data) => ['house', 'apartment', 'studio'].includes(data.propertyType),
              },
            },
            {
              name: 'bathrooms',
              label: 'Bathrooms',
              type: 'number',
              admin: {
                condition: (data) => ['house', 'apartment', 'studio'].includes(data.propertyType),
              },
            },
          ],
        },
        {
          name: 'features',
          label: 'Amenities & features',
          type: 'relationship',
          relationTo: 'features',
          hasMany: true,
        },
        {
          name: 'development',
          label: 'Linked development (optional)',
          type: 'relationship',
          relationTo: 'developments',
        },
        {
          type: 'collapsible',
          label: 'Map pin coordinates (optional)',
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'latitude', label: 'Latitude', type: 'number' },
                { name: 'longitude', label: 'Longitude', type: 'number' },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: '4. Search & SEO (optional)',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'slug',
          label: 'URL slug (auto)',
          type: 'text',
          required: true,
          unique: true,
          index: true,
        },
        {
          name: 'priceRwf',
          label: 'Price in RWF (auto)',
          type: 'number',
          index: true,
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'seoTitle',
          label: 'Search engine title (optional)',
          type: 'text',
          localized: true,
        },
        {
          name: 'seoDescription',
          label: 'Search engine summary (optional)',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'published',
      label: 'Show on Website (Published)',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Turn on when ready to appear publicly (requires at least 1 photo).',
      },
    },
    {
      name: 'featured',
      label: 'Feature on Home Page',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'status',
      label: 'Availability Status',
      type: 'select',
      required: true,
      defaultValue: 'available',
      options: [
        { label: 'Available', value: 'available' },
        { label: 'Reserved', value: 'reserved' },
        { label: 'Occupied', value: 'occupied' },
        { label: 'Under Construction', value: 'under_construction' },
        { label: 'Sold', value: 'sold' },
        { label: 'Inactive (Hidden)', value: 'inactive' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Inactive hides the property everywhere. Sold and Occupied show an unavailable notice by direct link only.',
      },
    },
    {
      name: 'reference',
      label: 'Property Code (Auto)',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Assigned automatically when saved (e.g., ZH-0001).',
      },
    },
    {
      name: 'owner',
      label: 'Property Owner (Private)',
      type: 'relationship',
      relationTo: 'owners',
      access: {
        read: isAdmin,
        update: isAdmin,
      },
      admin: {
        position: 'sidebar',
        description: 'Private landlord link for management reports (never shown publicly).',
      },
    },
  ],
}
