import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdminRead } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: {
    singular: 'FAQ',
    plural: 'FAQs',
  },
  admin: {
    useAsTitle: 'question',
    group: 'Website',
    defaultColumns: ['question', 'category', 'sort', 'published'],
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
          collection: 'faqs',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} FAQ "${doc.question}"`,
        })
        safeRevalidateTags(CACHE_TAGS.faqs)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'faqs',
          documentId: doc.id,
          summary: `Deleted FAQ "${doc.question}"`,
        })
        safeRevalidateTags(CACHE_TAGS.faqs)
      },
    ],
  },
  fields: [
    {
      name: 'question',
      label: 'Question',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'answer',
      label: 'Answer',
      type: 'textarea',
      localized: true,
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          defaultValue: 'general',
          options: [
            { label: 'General', value: 'general' },
            { label: 'Buying', value: 'buying' },
            { label: 'Selling', value: 'selling' },
            { label: 'Renting', value: 'renting' },
            { label: 'Developments', value: 'developments' },
          ],
        },
        {
          name: 'sort',
          label: 'Display Order',
          type: 'number',
          defaultValue: 0,
        },
      ],
    },
    {
      name: 'published',
      label: 'Active (Visible on website)',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: { position: 'sidebar' },
    },
  ],
}
