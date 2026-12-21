import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdminRead } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: {
    singular: 'Testimonial',
    plural: 'Testimonials',
  },
  admin: {
    useAsTitle: 'authorName',
    group: 'Website',
    defaultColumns: ['authorName', 'authorRole', 'published'],
  },
  access: {
    read: publishedOrAdminRead({ published: { equals: true } }),
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, req, operation }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: operation === 'create' ? 'create' : 'update',
          collection: 'testimonials',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} testimonial by ${doc.authorName}`,
        })
        safeRevalidateTags(CACHE_TAGS.testimonials)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'testimonials',
          documentId: doc.id,
          summary: `Deleted testimonial by ${doc.authorName}`,
        })
        safeRevalidateTags(CACHE_TAGS.testimonials)
      },
    ],
  },
  fields: [
    {
      name: 'contentLanguage',
      type: 'ui',
      admin: { components: { Field: '/components/admin/AdminLocaleTabs' } },
    },
    {
      name: 'quote',
      label: 'Client Review / Quote',
      type: 'textarea',
      localized: true,
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'authorName',
          label: 'Client Name',
          type: 'text',
          required: true,
        },
        {
          name: 'authorRole',
          label: 'Client Role or Location (Optional)',
          type: 'text',
          localized: true,
          admin: {
            description: 'Example: "Homeowner in Kigali".',
          },
        },
      ],
    },
    {
      name: 'photo',
      label: 'Client Photo (Optional)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { usage: { equals: 'testimonial' } },
      admin: {
        description:
          'When uploading a new photo here, choose "Client Testimonial Photo" as where the photo is used.',
      },
    },
    {
      name: 'published',
      label: 'Show on Website (Published)',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
  ],
}
