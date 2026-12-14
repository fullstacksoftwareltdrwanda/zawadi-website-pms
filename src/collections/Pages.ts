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
  labels: {
    singular: 'Website Page',
    plural: 'Website Pages',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Website',
    description:
      'Edit any public page (Home, About, Services, Contact, Fees, Privacy, Terms) or create a new page. Changes autosave as drafts until you click Publish.',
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
      ({ data, req, originalDoc }) => {
        if (!data) return data
        const incomingSlug = typeof data.slug === 'string' ? data.slug.trim() : ''
        const existingSlug = typeof originalDoc?.slug === 'string' ? originalDoc.slug.trim() : ''
        const effectiveTitle = data.title ?? originalDoc?.title
        if (!incomingSlug && !existingSlug && effectiveTitle) {
          const titleStr =
            typeof effectiveTitle === 'string'
              ? effectiveTitle
              : (effectiveTitle as any)?.en || (effectiveTitle as any)?.fr || 'page'
          data.slug =
            titleStr
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '') || 'page'
        }

        const slugStr = typeof data.slug === 'string' ? data.slug.trim().toLowerCase() : ''
        if (slugStr && RESERVED_CUSTOM_SLUGS.has(slugStr)) {
          throwValidationError(
            'pages',
            'slug',
            `The web link "${slugStr}" is reserved by a built-in website page.`,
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
      label: 'Page Title',
      type: 'text',
      localized: true,
      required: true,
      admin: {
        description: 'Title shown at the top of the page (switch to FR at the top for French).',
      },
    },
    {
      name: 'layout',
      label: 'Page Sections',
      type: 'blocks',
      required: true,
      minRows: 1,
      labels: {
        singular: 'Section',
        plural: 'Page Sections',
      },
      admin: {
        description: 'Click "Add Section" to add content blocks, or drag sections to reorder.',
      },
      blocks: [
        {
          slug: 'hero',
          labels: {
            singular: 'Top Banner (Hero)',
            plural: 'Top Banners',
          },
          fields: [
            { name: 'eyebrow', label: 'Small Top Label (Optional)', type: 'text', localized: true },
            { name: 'heading', label: 'Main Headline', type: 'text', localized: true, required: true },
            { name: 'text', label: 'Supporting Text', type: 'textarea', localized: true },
            {
              type: 'row',
              fields: [
                { name: 'primaryButtonText', label: 'Main Button Text', type: 'text', localized: true },
                { name: 'primaryButtonUrl', label: 'Main Button Link (e.g. /properties)', type: 'text' },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'secondaryButtonText', label: 'Second Button Text', type: 'text', localized: true },
                { name: 'secondaryButtonUrl', label: 'Second Button Link', type: 'text' },
              ],
            },
            {
              name: 'image',
              label: 'Banner Image (Optional)',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { usage: { equals: 'general' } },
            },
            {
              name: 'align',
              label: 'Text Alignment',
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
          labels: {
            singular: 'Rich Text Section',
            plural: 'Rich Text Sections',
          },
          fields: [{ name: 'body', label: 'Text Content', type: 'richText', localized: true, required: true }],
        },
        {
          slug: 'imageText',
          labels: {
            singular: 'Photo + Text Side-by-Side',
            plural: 'Photo + Text Sections',
          },
          fields: [
            {
              name: 'image',
              label: 'Photo',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { usage: { equals: 'general' } },
              required: true,
            },
            { name: 'heading', label: 'Heading', type: 'text', localized: true, required: true },
            { name: 'text', label: 'Paragraph Text', type: 'textarea', localized: true, required: true },
            {
              name: 'imageSide',
              label: 'Photo Side',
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
          labels: {
            singular: 'Services Grid (Automatic)',
            plural: 'Services Grids',
          },
          fields: [
            { name: 'heading', label: 'Section Heading', type: 'text', localized: true },
            { name: 'intro', label: 'Short Intro', type: 'textarea', localized: true },
          ],
        },
        {
          slug: 'featuredProperties',
          labels: {
            singular: 'Featured Properties Showcase',
            plural: 'Featured Properties Showcases',
          },
          fields: [
            { name: 'heading', label: 'Section Heading', type: 'text', localized: true },
            {
              type: 'row',
              fields: [
                { name: 'count', label: 'How many properties to show', type: 'number', defaultValue: 6, min: 3, max: 12 },
                {
                  name: 'mode',
                  label: 'Which properties to show',
                  type: 'select',
                  defaultValue: 'featured',
                  options: [
                    { label: 'Featured first', value: 'featured' },
                    { label: 'Latest published', value: 'latest' },
                  ],
                },
              ],
            },
          ],
        },
        {
          slug: 'developmentsStrip',
          labels: {
            singular: 'Developments Progress Strip',
            plural: 'Developments Progress Strips',
          },
          fields: [
            { name: 'heading', label: 'Section Heading', type: 'text', localized: true },
            { name: 'count', label: 'How many developments to show', type: 'number', defaultValue: 3, min: 1, max: 6 },
          ],
        },
        {
          slug: 'categoryTiles',
          labels: {
            singular: 'Property Category Tiles',
            plural: 'Property Category Tiles',
          },
          fields: [{ name: 'heading', label: 'Section Heading', type: 'text', localized: true }],
        },
        {
          slug: 'stats',
          labels: {
            singular: 'Key Numbers / Highlights',
            plural: 'Key Numbers / Highlights',
          },
          fields: [
            {
              name: 'items',
              label: 'Highlight Numbers (Up to 4)',
              type: 'array',
              maxRows: 4,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', label: 'Number or Value (e.g. 30+)', type: 'text', required: true },
                    { name: 'label', label: 'Label', type: 'text', localized: true, required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          slug: 'team',
          labels: {
            singular: 'Team Members Section',
            plural: 'Team Members Sections',
          },
          fields: [{ name: 'heading', label: 'Section Heading', type: 'text', localized: true }],
        },
        {
          slug: 'testimonials',
          labels: {
            singular: 'Client Testimonials Section',
            plural: 'Client Testimonials Sections',
          },
          fields: [{ name: 'heading', label: 'Section Heading', type: 'text', localized: true }],
        },
        {
          slug: 'faq',
          labels: {
            singular: 'Questions & Answers (FAQ)',
            plural: 'FAQ Sections',
          },
          fields: [
            { name: 'heading', label: 'Section Heading', type: 'text', localized: true },
            {
              name: 'items',
              label: 'Questions',
              type: 'array',
              fields: [
                { name: 'question', label: 'Question', type: 'text', localized: true, required: true },
                { name: 'answer', label: 'Answer', type: 'textarea', localized: true, required: true },
              ],
            },
          ],
        },
        {
          slug: 'ctaBanner',
          labels: {
            singular: 'Call-to-Action Banner',
            plural: 'Call-to-Action Banners',
          },
          fields: [
            { name: 'heading', label: 'Headline', type: 'text', localized: true, required: true },
            { name: 'text', label: 'Short Message', type: 'textarea', localized: true },
            {
              type: 'row',
              fields: [
                { name: 'buttonLabel', label: 'Button Text', type: 'text', localized: true, required: true },
                {
                  name: 'buttonType',
                  label: 'Button Action',
                  type: 'select',
                  defaultValue: 'whatsapp',
                  options: [
                    { label: 'Open WhatsApp', value: 'whatsapp' },
                    { label: 'Go to Website Page', value: 'page' },
                    { label: 'Custom Link', value: 'url' },
                  ],
                },
              ],
            },
            { name: 'buttonUrl', label: 'Link Path or URL (if not WhatsApp)', type: 'text' },
          ],
        },
        {
          slug: 'newsletter',
          labels: {
            singular: 'Newsletter Signup Box',
            plural: 'Newsletter Signup Boxes',
          },
          fields: [
            { name: 'heading', label: 'Section Heading', type: 'text', localized: true },
            { name: 'text', label: 'Short Message', type: 'textarea', localized: true },
          ],
        },
        {
          slug: 'contactDetails',
          labels: {
            singular: 'Office Contact & Hours',
            plural: 'Office Contact & Hours',
          },
          fields: [{ name: 'heading', label: 'Section Heading', type: 'text', localized: true }],
        },
        {
          slug: 'propertyMap',
          labels: {
            singular: 'Interactive Property Map',
            plural: 'Interactive Property Maps',
          },
          fields: [{ name: 'heading', label: 'Section Heading', type: 'text', localized: true }],
        },
      ],
    },
    {
      name: 'slug',
      label: 'Web Page Link Slug',
      type: 'text',
      localized: true,
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Created automatically from the title for new pages. Keep built-in slugs (home, about, services, contact, fees, privacy, terms) unchanged.',
      },
    },
    {
      name: 'seoTitle',
      label: 'Google Search Title (Optional)',
      type: 'text',
      localized: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'seoDescription',
      label: 'Google Search Summary (Optional)',
      type: 'text',
      localized: true,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}

export { FEATURE_ICON_OPTIONS }
