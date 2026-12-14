import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: {
    singular: 'Message & Meeting',
    plural: 'Messages & Meetings',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Requests',
    description: 'Messages and meeting requests sent from the website Contact page.',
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
      name: 'status',
      label: 'Status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New (Needs Reply)', value: 'new' },
        { label: 'Handled', value: 'handled' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          label: 'Type',
          type: 'select',
          required: true,
          options: [
            { label: 'Enquiry', value: 'inquiry' },
            { label: 'Meeting Request', value: 'meeting' },
          ],
          admin: { readOnly: true },
        },
        { name: 'name', label: 'Visitor Name', type: 'text', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'phone', label: 'Phone / WhatsApp', type: 'text' },
        { name: 'email', label: 'Email Address', type: 'email' },
      ],
    },
    { name: 'preferredTime', label: 'Preferred Meeting Time', type: 'text' },
    { name: 'message', label: 'Message', type: 'textarea', required: true },
    {
      name: 'property',
      label: 'Related Property (If any)',
      type: 'relationship',
      relationTo: 'properties',
    },
    {
      name: 'locale',
      label: 'Visitor Language',
      type: 'select',
      options: ['en', 'fr'],
      required: true,
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'consentAt',
      label: 'Consent Recorded At',
      type: 'date',
      required: true,
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
