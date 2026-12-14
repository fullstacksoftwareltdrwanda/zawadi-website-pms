import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'

export const Intents: CollectionConfig = {
  slug: 'intents',
  labels: {
    singular: 'WhatsApp Request',
    plural: 'WhatsApp Requests',
  },
  admin: {
    useAsTitle: 'referenceSnapshot',
    group: 'Requests',
    description:
      'Visitors who tapped Visit or Book on a property to chat on WhatsApp. Update status and add private notes here.',
    defaultColumns: ['type', 'referenceSnapshot', 'titleSnapshot', 'status', 'createdAt'],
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
      name: 'status',
      label: 'Follow-Up Status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'In Conversation', value: 'in_conversation' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'When you confirm a booking on WhatsApp, remember to also update the property status to Reserved.',
      },
    },
    {
      name: 'adminNote',
      label: 'Your Private Follow-Up Notes',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          label: 'Request Type',
          type: 'select',
          required: true,
          options: [
            { label: 'Visit', value: 'visit' },
            { label: 'Booking', value: 'booking' },
          ],
          admin: { readOnly: true },
        },
        {
          name: 'property',
          label: 'Property',
          type: 'relationship',
          relationTo: 'properties',
          required: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'referenceSnapshot', label: 'Property Code', type: 'text', required: true, admin: { readOnly: true } },
        { name: 'titleSnapshot', label: 'Property Title', type: 'text', required: true, admin: { readOnly: true } },
        { name: 'locationSnapshot', label: 'Location', type: 'text', required: true, admin: { readOnly: true } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Fee & Visitor Details (Captured Automatically)',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'feeSnapshot', label: 'Fee Shown', type: 'number', required: true, admin: { readOnly: true } },
            { name: 'feeCurrency', label: 'Fee Currency', type: 'select', options: ['RWF', 'USD'], required: true, admin: { readOnly: true } },
            { name: 'locale', label: 'Language', type: 'select', options: ['en', 'fr'], required: true, admin: { readOnly: true } },
            { name: 'deviceType', label: 'Device', type: 'select', options: ['mobile', 'tablet', 'desktop', 'other'], required: true, admin: { readOnly: true } },
          ],
        },
      ],
    },
  ],
}
