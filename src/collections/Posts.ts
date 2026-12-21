import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdminRead, throwValidationError } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'
import { resolveUniqueSlug } from '@/lib/admin-helpers'
import { isValidInstagramUrl, isValidVirtualTourUrl } from '@/lib/validators'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: {
    singular: 'Blog Post',
    plural: 'Blog Posts',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Website',
    defaultColumns: ['title', 'category', 'published', 'publishedAt'],
  },
  access: {
    read: publishedOrAdminRead({ published: { equals: true } }),
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      async ({ data, req, originalDoc }) => {
        if (!data) return data

        const autoSlug = await resolveUniqueSlug({
          payload: req.payload,
          collection: 'posts',
          incomingSlug: data.slug,
          existingSlug: originalDoc?.slug,
          sourceValue: data.title ?? originalDoc?.title,
          fallback: 'article',
          excludeId: originalDoc?.id,
        })
        if (autoSlug) {
          data.slug = autoSlug
        }

        const isPublished = data.published ?? originalDoc?.published
        if (isPublished && !(data.publishedAt ?? originalDoc?.publishedAt)) {
          data.publishedAt = new Date().toISOString()
        }

        if (data.youtubeUrl && !isValidVirtualTourUrl(data.youtubeUrl)) {
          throwValidationError(
            'posts',
            'youtubeUrl',
            'Video URL must start with https:// and use youtube.com, youtu.be, or vimeo.com.',
            req
          )
        }

        if (data.instagramUrl && !isValidInstagramUrl(data.instagramUrl)) {
          throwValidationError(
            'posts',
            'instagramUrl',
            'Instagram URL must start with https:// and use instagram.com.',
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
          collection: 'posts',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} blog post "${doc.title || doc.slug}"`,
        })
        safeRevalidateTags(CACHE_TAGS.posts)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'posts',
          documentId: doc.id,
          summary: `Deleted blog post "${doc.title || doc.slug}"`,
        })
        safeRevalidateTags(CACHE_TAGS.posts)
      },
    ],
  },
  fields: [
    {
      name: 'title',
      label: 'Post Title',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'slug',
      label: 'URL Slug (Auto)',
      type: 'text',
      unique: true,
      index: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          defaultValue: 'guides',
          options: [
            { label: 'Market News', value: 'news' },
            { label: 'Buying & Renting Guides', value: 'guides' },
            { label: 'Interior & Design', value: 'design' },
            { label: 'Rental Insights', value: 'rental' },
          ],
        },
        {
          name: 'authorName',
          label: 'Author',
          type: 'text',
          defaultValue: 'ZAWADI HOMES',
        },
      ],
    },
    {
      name: 'excerpt',
      label: 'Short Summary',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'content',
      label: 'Article Content',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'cover',
      label: 'Main Image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'gallery',
      label: 'Additional Images',
      type: 'array',
      fields: [
        {
          name: 'photo',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'youtubeUrl', label: 'YouTube URL', type: 'text' },
        { name: 'instagramUrl', label: 'Instagram URL', type: 'text' },
      ],
    },
    {
      name: 'published',
      label: 'Published',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      label: 'Publish Date',
      type: 'date',
      admin: { position: 'sidebar' },
    },
  ],
}
