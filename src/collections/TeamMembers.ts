import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdminRead } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  labels: {
    singular: 'Team Member',
    plural: 'Team Members',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Website',
    defaultColumns: ['name', 'role', 'sort', 'published'],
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
          collection: 'team-members',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} team member ${doc.name}`,
        })
        safeRevalidateTags(CACHE_TAGS.team)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'team-members',
          documentId: doc.id,
          summary: `Deleted team member ${doc.name}`,
        })
        safeRevalidateTags(CACHE_TAGS.team)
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
      type: 'row',
      fields: [
        {
          name: 'name',
          label: 'Full Name',
          type: 'text',
          required: true,
        },
        {
          name: 'role',
          label: 'Job Title / Role',
          type: 'text',
          localized: true,
          required: true,
        },
      ],
    },
    {
      name: 'bio',
      label: 'Short Bio',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'photo',
      label: 'Portrait Photo (Optional)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { usage: { equals: 'team' } },
      admin: {
        description:
          'When uploading a new portrait here, choose "Team Member Portrait" as where the photo is used. Initials show automatically if blank.',
      },
    },
    {
      name: 'published',
      label: 'Show on Website (Published)',
      type: 'checkbox',
      defaultValue: false,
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
  ],
}
