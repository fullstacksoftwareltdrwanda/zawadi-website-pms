import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdminRead } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'
import { resolveUniqueSlug } from '@/lib/admin-helpers'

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
  labels: {
    singular: 'Service',
    plural: 'Services',
  },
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
    beforeValidate: [
      async ({ data, req, originalDoc }) => {
        if (!data) return data
        const autoSlug = await resolveUniqueSlug({
          payload: req.payload,
          collection: 'services',
          incomingSlug: data.slug,
          existingSlug: originalDoc?.slug,
          sourceValue: data.title ?? originalDoc?.title,
          fallback: 'service',
          excludeId: originalDoc?.id,
        })
        if (autoSlug) {
          data.slug = autoSlug
        }
        return data
      },
    ],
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
      name: 'contentLanguage',
      type: 'ui',
      admin: { components: { Field: '/components/admin/AdminLocaleTabs' } },
    },
    {
      name: 'title',
      label: 'Service Name',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'summary',
      label: 'Short Summary (Shown on Service Cards)',
      type: 'textarea',
      localized: true,
      required: true,
    },
    {
      name: 'body',
      label: 'Full Service Details (Optional)',
      type: 'richText',
      localized: true,
    },
    {
      name: 'published',
      label: 'Show on Website (Published)',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'icon',
      label: 'Icon',
      type: 'select',
      required: true,
      options: SERVICE_ICON_OPTIONS,
      defaultValue: 'home',
      admin: { position: 'sidebar' },
    },
    {
      name: 'sort',
      label: 'Display Order',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Smaller numbers appear first.',
      },
    },
    {
      name: 'slug',
      label: 'Web Page Link Slug (Auto)',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        description: 'Created automatically from Service Name if left blank.',
      },
    },
  ],
}
