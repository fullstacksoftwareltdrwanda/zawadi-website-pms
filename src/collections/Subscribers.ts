import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  labels: {
    singular: 'Subscriber',
    plural: 'Newsletter Subscribers',
  },
  admin: {
    useAsTitle: 'email',
    group: 'Requests',
    description:
      'Confirmed and pending email subscribers. Click "Export CSV" above to download the full list.',
    defaultColumns: ['email', 'name', 'locale', 'status', 'confirmedAt'],
    components: {
      beforeListTable: ['/components/admin/SubscribersExportButton'],
    },
  },
  access: {
    read: isAdmin,
    create: isAdmin, // Public subscribes happen only via /api/v1/newsletter (Local API overrideAccess)
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, req, operation }) => {
        if (!req.user) return
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user.id,
          action: operation === 'create' ? 'create' : 'update',
          collection: 'subscribers',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} subscriber ${doc.email} (${doc.status})`,
        })
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        if (!req.user) return
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user.id,
          action: 'delete',
          collection: 'subscribers',
          documentId: doc.id,
          summary: `Deleted subscriber ${doc.email}`,
        })
      },
    ],
  },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true },
    { name: 'name', type: 'text' },
    { name: 'locale', type: 'select', options: ['en', 'fr'], required: true, defaultValue: 'en' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Unsubscribed', value: 'unsubscribed' },
      ],
    },
    {
      name: 'confirmTokenHash',
      type: 'text',
      hidden: true,
      access: { read: () => false, update: () => false },
    },
    {
      name: 'unsubscribeTokenHash',
      type: 'text',
      hidden: true,
      access: { read: () => false, update: () => false },
    },
    { name: 'consentAt', type: 'date' },
    { name: 'confirmedAt', type: 'date' },
    { name: 'unsubscribedAt', type: 'date' },
    { name: 'source', type: 'select', options: ['site', 'contact'], defaultValue: 'site' },
  ],
}
