import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  admin: {
    useAsTitle: 'message',
    group: 'Requests',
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
