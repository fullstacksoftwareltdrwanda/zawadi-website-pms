import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdminRead, throwValidationError } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

export const Developments: CollectionConfig = {
  slug: 'developments',
  admin: {
    useAsTitle: 'name',
    group: 'Properties',
    defaultColumns: ['name', 'progressStage', 'progressPercent', 'published'],
  },
  access: {
    read: publishedOrAdminRead({ published: { equals: true } }),
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data, originalDoc, req }) => {
        if (!data) return data
        if (!data.slug && data.name) {
          const nameStr =
            typeof data.name === 'string' ? data.name : (data.name as any)?.en || 'development'
          data.slug = nameStr
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        }

        const published = data.published ?? originalDoc?.published
        const cover = data.cover ?? originalDoc?.cover
        if (published && !cover) {
          throwValidationError(
            'developments',
            'cover',
            'A development cannot be published without a cover photo.',
            req
          )
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, operation }) => {
        if (
          doc.progressStage === 'completed' &&
          previousDoc?.progressStage !== 'completed'
        ) {
          await req.payload.update({
            collection: 'properties',
            req,
            overrideAccess: true,
            where: {
              and: [
                { development: { equals: doc.id } },
                { status: { equals: 'under_construction' } },
              ],
            },
            data: { status: 'available' },
          })
        }

        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: operation === 'create' ? 'create' : 'update',
          collection: 'developments',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} development ${doc.name} (${doc.progressStage})`,
        })
        safeRevalidateTags(CACHE_TAGS.developments, CACHE_TAGS.properties)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'developments',
          documentId: doc.id,
          summary: `Deleted development ${doc.name}`,
        })
        safeRevalidateTags(CACHE_TAGS.developments, CACHE_TAGS.properties)
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'progressStage',
      type: 'select',
      required: true,
      options: [
        { label: 'Planning', value: 'planning' },
        { label: 'Foundation', value: 'foundation' },
        { label: 'Structure', value: 'structure' },
        { label: 'Roofing', value: 'roofing' },
        { label: 'Finishing', value: 'finishing' },
        { label: 'Completed', value: 'completed' },
      ],
      defaultValue: 'foundation',
    },
    {
      name: 'progressPercent',
      type: 'number',
      required: true,
      min: 0,
      max: 100,
      defaultValue: 0,
    },
    {
      name: 'expectedCompletion',
      type: 'date',
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { usage: { equals: 'development' } },
      required: true,
    },
    {
      name: 'district',
      type: 'relationship',
      relationTo: 'locations',
      filterOptions: { level: { equals: 'district' } },
      required: true,
    },
    {
      name: 'sector',
      type: 'relationship',
      relationTo: 'locations',
      filterOptions: { level: { equals: 'sector' } },
    },
    {
      name: 'updates',
      type: 'array',
      fields: [
        { name: 'date', type: 'date', required: true },
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'body', type: 'textarea', localized: true },
        {
          name: 'photos',
          type: 'array',
          fields: [
            {
              name: 'photo',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { usage: { equals: 'development' } },
              required: true,
            },
          ],
        },
      ],
    },
    {
      name: 'published',
      type: 'checkbox',
      defaultValue: false,
      index: true,
    },
  ],
}
