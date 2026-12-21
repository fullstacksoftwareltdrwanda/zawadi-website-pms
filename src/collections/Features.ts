import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'
import { resolveUniqueSlug } from '@/lib/admin-helpers'

export const FEATURE_ICON_OPTIONS = [
  { label: 'Parking (parking-circle)', value: 'parking-circle' },
  { label: 'Water Supply (droplet)', value: 'droplet' },
  { label: 'Electricity (zap)', value: 'zap' },
  { label: 'Security (shield-check)', value: 'shield-check' },
  { label: 'Garden (trees)', value: 'trees' },
  { label: 'Internet Ready (wifi)', value: 'wifi' },
  { label: 'Balcony (fence)', value: 'fence' },
  { label: 'Generator (battery-charging)', value: 'battery-charging' },
  { label: 'Solar (sun)', value: 'sun' },
  { label: 'Furnished (armchair)', value: 'armchair' },
  { label: 'Gated (lock)', value: 'lock' },
  { label: 'Borehole (waves)', value: 'waves' },
]

export const Features: CollectionConfig = {
  slug: 'features',
  labels: {
    singular: 'Property Amenity',
    plural: 'Property Amenities',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Properties',
    defaultColumns: ['name', 'kind', 'icon', 'sort'],
  },
  access: {
    read: ({ req }) => {
      if (req.user && (req.user as any).mustChangePassword) return false
      return true
    },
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
          collection: 'features',
          incomingSlug: data.slug,
          existingSlug: originalDoc?.slug,
          sourceValue: data.name ?? originalDoc?.name,
          fallback: 'feature',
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
          collection: 'features',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} feature ${doc.slug}`,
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
          collection: 'features',
          documentId: doc.id,
          summary: `Deleted feature ${doc.slug}`,
        })
        safeRevalidateTags(CACHE_TAGS.properties)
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
      name: 'name',
      label: 'Amenity Name',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'kind',
          label: 'Group',
          type: 'select',
          required: true,
          defaultValue: 'feature',
          options: [
            { label: 'Property Feature', value: 'feature' },
            { label: 'Amenity', value: 'amenity' },
            { label: 'Ideal For', value: 'ideal_for' },
          ],
        },
        {
          name: 'icon',
          label: 'Icon',
          type: 'select',
          options: FEATURE_ICON_OPTIONS,
          defaultValue: 'shield-check',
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
      name: 'slug',
      label: 'System Key (Auto)',
      type: 'text',
      unique: true,
      admin: {
        position: 'sidebar',
        description: 'Created automatically from the amenity name if left blank.',
      },
    },
  ],
}
