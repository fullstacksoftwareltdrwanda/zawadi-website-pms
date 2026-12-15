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
    description:
      'Add and manage houses, apartments, studios, offices, shops, and land. Set "Show on Website" on when ready to publish.',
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
          label: '1. Essentials & Price',
          description: 'Title, type, price, and description — everything needed to describe the property.',
          fields: [
            {
              name: 'title',
              label: 'Property Title',
              type: 'text',
              localized: true,
              required: true,
              admin: {
                description:
                  'Example: "4-Bedroom Villa in Kibagabaga". Switch to FR at the top only if adding French.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'listingCategory',
                  label: 'Listing Type',
                  type: 'select',
                  required: true,
                  options: [
                    { label: 'For Sale', value: 'sale' },
                    { label: 'For Rent', value: 'rent' },
                  ],
                },
                {
                  name: 'propertyType',
                  label: 'Property Type',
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
                  label: 'Rent Billing Period',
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
                    description: 'Choose Monthly or Yearly for rentals.',
                  },
                },
              ],
            },
            {
              name: 'description',
              label: 'Property Description',
              type: 'textarea',
              localized: true,
              required: true,
              admin: {
                description: 'Highlight key features, nearby landmarks, and neighborhood details.',
              },
            },
            {
              type: 'collapsible',
              label: 'Visit & Booking Fees (Optional — leave 0 for no fee)',
              admin: {
                initCollapsed: true,
                description:
                  'Leave at 0 to display "No visit fee" / "No booking fee" on the public listing.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'visitFee',
                      label: 'Visit Fee',
                      type: 'number',
                      defaultValue: 0,
                      min: 0,
                    },
                    {
                      name: 'bookingFee',
                      label: 'Booking Fee',
                      type: 'number',
                      defaultValue: 0,
                      min: 0,
                    },
                    {
                      name: 'feeCurrency',
                      label: 'Fee Currency',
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
          label: '2. Photos & Video',
          description:
            'Upload photos from your computer or phone. The first photo is the cover image, and the ZAWADI HOMES watermark is added automatically.',
          fields: [
            {
              name: 'gallery',
              label: 'Property Photos',
              type: 'array',
              labels: {
                singular: 'Photo',
                plural: 'Photos',
              },
              admin: {
                description:
                  'First photo becomes the cover photo. Drag rows to reorder. At least 1 photo is required before publishing.',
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
              label: 'Video / Virtual Tour Link (Optional)',
              type: 'text',
              admin: {
                description:
                  'Optional HTTPS link from YouTube, Vimeo, or Matterport (example: https://youtu.be/...).',
              },
            },
          ],
        },
        {
          label: '3. Location & Features',
          description: 'Where the property is located, room counts or plot size, and amenities.',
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
                  label: 'Sector (Optional)',
                  type: 'relationship',
                  relationTo: 'locations',
                  filterOptions: filterSectorsByDistrict,
                  admin: {
                    description: 'Shows sectors in the selected district.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'plotSizeSqm',
                  label: 'Area / Plot Size (sq m)',
                  type: 'number',
                  admin: {
                    description:
                      'Living/floor area in m² for houses & apartments (e.g. 150) or plot size for Land (required for Land).',
                  },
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
              label: 'Amenities & Features',
              type: 'relationship',
              relationTo: 'features',
              hasMany: true,
              admin: {
                description: 'Pick all that apply (Parking, Water, Security, Garden, etc.).',
              },
            },
            {
              name: 'development',
              label: 'Linked Construction Development (Optional)',
              type: 'relationship',
              relationTo: 'developments',
            },
            {
              type: 'collapsible',
              label: 'Map Pin Coordinates (Optional)',
              admin: {
                initCollapsed: true,
                description:
                  'Optional. Right-click the spot on Google Maps, click the latitude/longitude numbers to copy, and paste them here.',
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
          label: '4. Search & Advanced (Optional)',
          description: 'Auto-generated web link, RWF equivalent, and optional Google search text.',
          fields: [
            {
              name: 'slug',
              label: 'Web Page Link Slug (Auto)',
              type: 'text',
              required: true,
              unique: true,
              index: true,
              admin: {
                description: 'Created automatically from the title if left blank.',
              },
            },
            {
              name: 'priceRwf',
              label: 'Price in RWF (Auto-calculated)',
              type: 'number',
              index: true,
              admin: {
                readOnly: true,
                description: 'Calculated automatically from Price, Currency, and Settings rate.',
              },
            },
            {
              name: 'seoTitle',
              label: 'Google Search Title (Optional)',
              type: 'text',
              localized: true,
            },
            {
              name: 'seoDescription',
              label: 'Google Search Summary (Optional)',
              type: 'text',
              localized: true,
            },
          ],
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
