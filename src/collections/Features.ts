import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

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
  admin: {
    useAsTitle: 'name',
    group: 'Properties',
    defaultColumns: ['name', 'slug', 'icon', 'sort'],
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
      name: 'name',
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
      name: 'icon',
      type: 'select',
      required: true,
      options: FEATURE_ICON_OPTIONS,
      defaultValue: 'shield-check',
    },
    {
      name: 'sort',
      type: 'number',
      defaultValue: 0,
    },
  ],
}
