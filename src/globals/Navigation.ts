import type { GlobalConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Menus & Footer',
  admin: {
    group: 'Website',
    description: 'Edit the top menu links and footer text shown across the public website.',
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
      label: 'Top Header Menu Links (Up to 6)',
      type: 'array',
      maxRows: 6,
      admin: {
        description:
          'Links shown in the top bar. Switch the locale toggle at the top to translate labels into French.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', label: 'Button / Link Text', type: 'text', localized: true, required: true },
            {
              name: 'type',
              label: 'Link Destination Type',
              type: 'select',
              defaultValue: 'url',
              options: [
                { label: 'Web Path (e.g. /properties)', value: 'url' },
                { label: 'Website Page', value: 'page' },
              ],
            },
          ],
        },
        {
          name: 'page',
          label: 'Select Website Page',
          type: 'relationship',
          relationTo: 'pages',
          admin: { condition: (_, siblingData) => siblingData?.type === 'page' },
        },
        {
          name: 'url',
          label: 'Web Path or URL',
          type: 'text',
          admin: { condition: (_, siblingData) => siblingData?.type !== 'page' },
        },
      ],
    },
    {
      name: 'footerColumns',
      label: 'Footer Link Columns',
      type: 'array',
      fields: [
        { name: 'title', label: 'Column Heading', type: 'text', localized: true, required: true },
        {
          name: 'links',
          label: 'Links in Column',
          type: 'array',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', label: 'Link Text', type: 'text', localized: true, required: true },
                { name: 'url', label: 'Web Path or URL', type: 'text', required: true },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'footerText',
      label: 'Footer Bottom Line',
      type: 'text',
      localized: true,
      defaultValue: 'ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw · +250 788 211 515',
    },
  ],
}
