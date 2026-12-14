import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'

export const Campaigns: CollectionConfig = {
  slug: 'campaigns',
  admin: {
    useAsTitle: 'subject',
    group: 'Requests',
    defaultColumns: ['subject', 'status', 'recipientCount', 'sentAt'],
    components: {
      edit: {
        beforeDocumentControls: ['/components/admin/CampaignSendButton'],
      },
    },
  },
  access: {
    read: isAdmin,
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
          collection: 'campaigns',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} campaign "${doc.subject}" (${doc.status})`,
        })
      },
    ],
  },
  fields: [
    { name: 'subject', type: 'text', localized: true, required: true },
    { name: 'body', type: 'richText', localized: true, required: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Sending', value: 'sending' },
        { label: 'Sent', value: 'sent' },
      ],
      admin: { readOnly: true },
    },
    { name: 'sentAt', type: 'date', admin: { readOnly: true } },
    { name: 'recipientCount', type: 'number', defaultValue: 0, admin: { readOnly: true } },
  ],
}
