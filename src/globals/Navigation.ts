import type { GlobalConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  admin: {
    group: 'Website',
  },
  access: {
    read: ({ req }) => {
      if (req.user && (req.user as any).mustChangePassword) return false
      return true
    },
    update: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'update',
          collection: 'navigation',
          summary: 'Updated site navigation links',
        })
        safeRevalidateTags(CACHE_TAGS.navigation)
      },
    ],
  },
  fields: [
    {
      name: 'headerLinks',
      type: 'array',
      maxRows: 6,
      fields: [
        { name: 'label', type: 'text', localized: true, required: true },
        {
          name: 'type',
          type: 'select',
          defaultValue: 'url',
          options: [
            { label: 'URL', value: 'url' },
            { label: 'Page', value: 'page' },
          ],
        },
        {
          name: 'page',
          type: 'relationship',
          relationTo: 'pages',
          admin: { condition: (_, siblingData) => siblingData?.type === 'page' },
        },
        {
          name: 'url',
          type: 'text',
          admin: { condition: (_, siblingData) => siblingData?.type !== 'page' },
        },
      ],
    },
    {
      name: 'footerColumns',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', localized: true, required: true },
        {
          name: 'links',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', localized: true, required: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'footerText',
      type: 'text',
      localized: true,
      defaultValue: 'ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw · +250 788 211 515',
    },
  ],
}
