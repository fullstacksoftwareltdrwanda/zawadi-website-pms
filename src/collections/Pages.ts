import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdminRead, throwValidationError } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'
import { FEATURE_ICON_OPTIONS } from './Features'

const RESERVED_CUSTOM_SLUGS = new Set([
  'properties',
  'biens',
  'developments',
  'developpements',
  'newsletter',
  'admin',
  'zawa',
  'api',
  'media',
])

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    group: 'Website',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 800,
      },
    },
  },
  access: {
    read: publishedOrAdminRead({ _status: { equals: 'published' } }),
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        if (!data) return data
        const slugStr = typeof data.slug === 'string' ? data.slug.trim().toLowerCase() : ''
        if (slugStr && RESERVED_CUSTOM_SLUGS.has(slugStr)) {
          throwValidationError(
            'pages',
            'slug',
            `The slug "${slugStr}" is reserved by a fixed application route.`,
            req
          )
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, req, operation }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: operation === 'create' ? 'create' : 'update',
          collection: 'pages',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} page "${doc.title || doc.slug}"`,
        })
        safeRevalidateTags(CACHE_TAGS.pages)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'pages',
          documentId: doc.id,
          summary: `Deleted page "${doc.title || doc.slug}"`,
        })
        safeRevalidateTags(CACHE_TAGS.pages)
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      localized: true,
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'layout',
      type: 'blocks',
      required: true,
      minRows: 1,
      blocks: [
        {
          slug: 'hero',
          fields: [
            { name: 'eyebrow', type: 'text', localized: true },
            { name: 'heading', type: 'text', localized: true, required: true },
            { name: 'text', type: 'textarea', localized: true },
            { name: 'primaryButtonText', type: 'text', localized: true },
            { name: 'primaryButtonUrl', type: 'text' },
            { name: 'secondaryButtonText', type: 'text', localized: true },
            { name: 'secondaryButtonUrl', type: 'text' },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { usage: { equals: 'general' } },
            },
            {
              name: 'align',
              type: 'select',
              defaultValue: 'left',
              options: [
                { label: 'Left', value: 'left' },
                { label: 'Center', value: 'center' },
              ],
            },
          ],
        },
        {
          slug: 'prose',
          fields: [{ name: 'body', type: 'richText', localized: true, required: true }],
        },
        {
          slug: 'imageText',
          fields: [
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { usage: { equals: 'general' } },
              required: true,
            },
            { name: 'heading', type: 'text', localized: true, required: true },
            { name: 'text', type: 'textarea', localized: true, required: true },
            {
              name: 'imageSide',
              type: 'select',
              defaultValue: 'left',
              options: [
                { label: 'Left', value: 'left' },
                { label: 'Right', value: 'right' },
              ],
            },
          ],
        },
        {
          slug: 'servicesGrid',
          fields: [
            { name: 'heading', type: 'text', localized: true },
            { name: 'intro', type: 'textarea', localized: true },
          ],
        },
        {
          slug: 'featuredProperties',
          fields: [
            { name: 'heading', type: 'text', localized: true },
            { name: 'count', type: 'number', defaultValue: 6, min: 3, max: 12 },
            {
              name: 'mode',
              type: 'select',
              defaultValue: 'featured',
              options: [
                { label: 'Featured first', value: 'featured' },
                { label: 'Latest published', value: 'latest' },
              ],
            },
          ],
        },
        {
          slug: 'developmentsStrip',
          fields: [
            { name: 'heading', type: 'text', localized: true },
            { name: 'count', type: 'number', defaultValue: 3, min: 1, max: 6 },
          ],
        },
        {
          slug: 'categoryTiles',
          fields: [{ name: 'heading', type: 'text', localized: true }],
        },
        {
          slug: 'stats',
          fields: [
            {
              name: 'items',
              type: 'array',
              maxRows: 4,
              fields: [
                { name: 'value', type: 'text', required: true },
                { name: 'label', type: 'text', localized: true, required: true },
              ],
            },
          ],
        },
        {
          slug: 'team',
          fields: [{ name: 'heading', type: 'text', localized: true }],
        },
        {
          slug: 'testimonials',
          fields: [{ name: 'heading', type: 'text', localized: true }],
        },
        {
          slug: 'faq',
          fields: [
            { name: 'heading', type: 'text', localized: true },
            {
              name: 'items',
              type: 'array',
              fields: [
                { name: 'question', type: 'text', localized: true, required: true },
                { name: 'answer', type: 'textarea', localized: true, required: true },
              ],
            },
          ],
        },
        {
          slug: 'ctaBanner',
          fields: [
            { name: 'heading', type: 'text', localized: true, required: true },
            { name: 'text', type: 'textarea', localized: true },
            { name: 'buttonLabel', type: 'text', localized: true, required: true },
            {
              name: 'buttonType',
              type: 'select',
              defaultValue: 'whatsapp',
              options: [
                { label: 'WhatsApp', value: 'whatsapp' },
                { label: 'Page', value: 'page' },
                { label: 'URL', value: 'url' },
              ],
            },
            { name: 'buttonUrl', type: 'text' },
          ],
        },
        {
          slug: 'newsletter',
          fields: [
            { name: 'heading', type: 'text', localized: true },
            { name: 'text', type: 'textarea', localized: true },
          ],
        },
        {
          slug: 'contactDetails',
          fields: [{ name: 'heading', type: 'text', localized: true }],
        },
        {
          slug: 'propertyMap',
          fields: [{ name: 'heading', type: 'text', localized: true }],
        },
      ],
    },
    {
      name: 'seoTitle',
      type: 'text',
      localized: true,
    },
    {
      name: 'seoDescription',
      type: 'text',
      localized: true,
    },
  ],
}

export { FEATURE_ICON_OPTIONS }
