import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'

export const Campaigns: CollectionConfig = {
  slug: 'campaigns',
  labels: {
    singular: 'Newsletter Campaign',
    plural: 'Email Newsletters',
  },
  admin: {
    useAsTitle: 'subject',
    group: 'Requests',
    description:
      'Step 1: Write Subject and Message (switch to FR at top for French). Step 2: Click Save. Step 3: Click "Send to confirmed subscribers".',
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
    {
      name: 'subject',
      label: 'Email Subject Line',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'body',
      label: 'Newsletter Message',
      type: 'richText',
      localized: true,
      required: true,
    },
    {
      name: 'status',
      label: 'Delivery Status',
      type: 'select',
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Sending', value: 'sending' },
        { label: 'Sent', value: 'sent' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'sentAt',
      label: 'Sent Date',
      type: 'date',
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'recipientCount',
      label: 'Subscribers Sent To',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
