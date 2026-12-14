import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: {
    useAsTitle: 'name',
    group: 'Requests',
    defaultColumns: ['name', 'type', 'phone', 'email', 'status', 'createdAt'],
  },
  access: {
    read: isAdmin,
    create: isAdmin, // Public writes only via /api/v1/inquiries (Local API)
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, req, operation }) => {
        if (operation === 'update') {
          await writeAuditLog({
            payload: req.payload,
            req,
            actorId: req.user?.id,
            action: 'update',
            collection: 'inquiries',
            documentId: doc.id,
            summary: `Updated inquiry from ${doc.name} status to ${doc.status}`,
          })
        }
      },
    ],
  },
  fields: [
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Enquiry', value: 'inquiry' },
        { label: 'Meeting Request', value: 'meeting' },
      ],
    },
    { name: 'name', type: 'text', required: true },
    { name: 'phone', type: 'text' },
    { name: 'email', type: 'email' },
    { name: 'message', type: 'textarea', required: true },
    { name: 'preferredTime', type: 'text' },
    {
      name: 'property',
      type: 'relationship',
      relationTo: 'properties',
    },
    { name: 'locale', type: 'select', options: ['en', 'fr'], required: true },
    { name: 'consentAt', type: 'date', required: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Handled', value: 'handled' },
      ],
    },
  ],
}
