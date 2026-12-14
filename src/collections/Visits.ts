import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/lib/access'

export const Visits: CollectionConfig = {
  slug: 'visits',
  labels: {
    singular: 'Visitor Log',
    plural: 'Visitor Stats',
  },
  admin: {
    useAsTitle: 'path',
    group: 'Settings',
    description: 'Anonymous non-bot visitor records (summarized automatically on the Dashboard).',
    defaultColumns: ['path', 'locale', 'deviceType', 'browser', 'isBot', 'createdAt'],
    baseFilter: () => ({ isBot: { equals: false } }),
  },
  access: {
    read: isAdmin,
    create: isAdmin, // Public writes only via /api/v1/visits (Local API)
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    { name: 'visitorHash', type: 'text', required: true, index: true },
    { name: 'path', type: 'text', required: true },
    { name: 'locale', type: 'select', options: ['en', 'fr'], required: true },
    { name: 'property', type: 'relationship', relationTo: 'properties' },
    { name: 'deviceType', type: 'select', options: ['mobile', 'tablet', 'desktop', 'other'] },
    { name: 'browser', type: 'text' },
    { name: 'referrerHost', type: 'text' },
    { name: 'isBot', type: 'checkbox', defaultValue: false, index: true },
  ],
}
