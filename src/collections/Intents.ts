import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'

export const Intents: CollectionConfig = {
  slug: 'intents',
  admin: {
    useAsTitle: 'referenceSnapshot',
    group: 'Requests',
    defaultColumns: ['type', 'referenceSnapshot', 'titleSnapshot', 'locale', 'status', 'createdAt'],
  },
  access: {
    read: isAdmin,
    create: isAdmin, // Public writes only via /api/v1/intents (Local API)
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
            collection: 'intents',
            documentId: doc.id,
            summary: `Updated intent ${doc.referenceSnapshot} status to ${doc.status}`,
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
        { label: 'Visit', value: 'visit' },
        { label: 'Booking', value: 'booking' },
      ],
    },
    {
      name: 'property',
      type: 'relationship',
      relationTo: 'properties',
      required: true,
    },
    { name: 'referenceSnapshot', type: 'text', required: true },
    { name: 'titleSnapshot', type: 'text', required: true },
    { name: 'locationSnapshot', type: 'text', required: true },
    { name: 'feeSnapshot', type: 'number', required: true },
    { name: 'feeCurrency', type: 'select', options: ['RWF', 'USD'], required: true },
    { name: 'locale', type: 'select', options: ['en', 'fr'], required: true },
    { name: 'deviceType', type: 'select', options: ['mobile', 'tablet', 'desktop', 'other'], required: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'In Conversation', value: 'in_conversation' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
    },
    { name: 'adminNote', type: 'textarea' },
  ],
}
