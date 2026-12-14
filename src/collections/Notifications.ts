import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  labels: {
    singular: 'Alert',
    plural: 'Alerts & Reminders',
  },
  admin: {
    useAsTitle: 'message',
    group: 'Requests',
    description: 'Unread notifications shown on your Dashboard.',
    defaultColumns: ['kind', 'message', 'read', 'createdAt'],
  },
  access: {
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: ['visit', 'intent', 'inquiry', 'subscriber', 'lease', 'system'],
    },
    { name: 'message', type: 'text', required: true },
    { name: 'link', type: 'text' },
    { name: 'read', type: 'checkbox', defaultValue: false, index: true },
  ],
}
