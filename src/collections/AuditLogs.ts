import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'

export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  labels: {
    singular: 'Activity Log',
    plural: 'Activity History',
  },
  admin: {
    useAsTitle: 'summary',
    group: 'Settings',
    description: 'Read-only log of sign-ins and changes made inside the admin portal.',
    defaultColumns: ['action', 'collection', 'summary', 'createdAt'],
  },
  access: {
    read: isAdmin,
    create: () => false, // Created internally only via Local API overrideAccess
    update: () => false, // Nobody can edit or delete audit logs
    delete: () => false,
  },
  fields: [
    { name: 'actor', type: 'relationship', relationTo: 'users' },
    {
      name: 'action',
      type: 'select',
      required: true,
      options: ['create', 'update', 'delete', 'send', 'login'],
    },
    { name: 'collection', type: 'text' },
    { name: 'documentId', type: 'text' },
    { name: 'summary', type: 'text', required: true },
  ],
}
