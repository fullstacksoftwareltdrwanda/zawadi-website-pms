import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdminRead } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

const SERVICE_ICON_OPTIONS = [
  { label: 'Home (home)', value: 'home' },
  { label: 'Trending Up (trending-up)', value: 'trending-up' },
  { label: 'Key Round (key-round)', value: 'key-round' },
  { label: 'Building (building-2)', value: 'building-2' },
  { label: 'Calculator (calculator)', value: 'calculator' },
  { label: 'Map (map)', value: 'map' },
]

export const Services: CollectionConfig = {
  slug: 'services',
  admin: {
    useAsTitle: 'title',
    group: 'Website',
    defaultColumns: ['title', 'sort', 'published'],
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
          collection: 'services',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} service ${doc.slug}`,
        })
        safeRevalidateTags(CACHE_TAGS.services)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'services',
          documentId: doc.id,
          summary: `Deleted service ${doc.slug}`,
        })
        safeRevalidateTags(CACHE_TAGS.services)
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'summary',
      type: 'textarea',
      localized: true,
      required: true,
    },
    {
      name: 'body',
      type: 'richText',
      localized: true,
    },
    {
      name: 'icon',
      type: 'select',
      required: true,
      options: SERVICE_ICON_OPTIONS,
      defaultValue: 'home',
    },
    {
      name: 'sort',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'published',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
