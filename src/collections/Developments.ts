import type { CollectionConfig } from 'payload'
import { isAdmin, publishedOrAdminRead, throwValidationError } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'
import { filterSectorsByDistrict, resolveUniqueSlug } from '@/lib/admin-helpers'

export const Developments: CollectionConfig = {
  slug: 'developments',
  labels: {
    singular: 'Development',
    plural: 'Developments',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Properties',
    description:
      'Manage properties under construction, progress percentages, and photo updates. Setting status to Completed moves linked properties to Available.',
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
      async ({ data, originalDoc, req }) => {
        if (!data) return data
        const autoSlug = await resolveUniqueSlug({
          payload: req.payload,
          collection: 'developments',
          incomingSlug: data.slug,
          existingSlug: originalDoc?.slug,
          sourceValue: data.name ?? originalDoc?.name,
          fallback: 'development',
          excludeId: originalDoc?.id,
        })
        if (autoSlug) {
          data.slug = autoSlug
        }

        const published = data.published ?? originalDoc?.published
        const cover = data.cover ?? originalDoc?.cover
        if (published && !cover) {
          throwValidationError(
            'developments',
            'cover',
            'Please upload or select a cover photo before publishing this development.',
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
      type: 'tabs',
      tabs: [
        {
          label: '1. Project Details & Cover',
          description: 'Project name, summary, location, and main cover photo.',
          fields: [
            {
              name: 'name',
              label: 'Development Name',
              type: 'text',
              localized: true,
              required: true,
              admin: {
                description: 'English name required; use the locale toggle at the top to add French.',
              },
            },
            {
              name: 'description',
              label: 'Project Overview',
              type: 'textarea',
              localized: true,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'district',
                  label: 'District',
                  type: 'relationship',
                  relationTo: 'locations',
                  filterOptions: { level: { equals: 'district' } },
                  required: true,
                },
                {
                  name: 'sector',
                  label: 'Sector (Optional)',
                  type: 'relationship',
                  relationTo: 'locations',
                  filterOptions: filterSectorsByDistrict,
                },
              ],
            },
            {
              name: 'cover',
              label: 'Cover Photo (Watermarked automatically)',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { usage: { equals: 'development' } },
              required: true,
              admin: {
                description:
                  'When uploading a new photo here, choose "Development Photo" as where the photo is used.',
              },
            },
          ],
        },
        {
          label: '2. Progress Updates',
          description: 'Post dated milestone photos and notes for buyers and investors.',
          fields: [
            {
              name: 'updates',
              label: 'Construction Updates',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'date', label: 'Update Date', type: 'date', required: true },
                    { name: 'title', label: 'Update Headline', type: 'text', localized: true, required: true },
                  ],
                },
                { name: 'body', label: 'Details', type: 'textarea', localized: true },
                {
                  name: 'photos',
                  label: 'Progress Photos',
                  type: 'array',
                  fields: [
                    {
                      name: 'photo',
                      label: 'Photo',
                      type: 'upload',
                      relationTo: 'media',
                      filterOptions: { usage: { equals: 'development' } },
                      required: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'published',
      label: 'Show on Website (Published)',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Requires a cover photo.',
      },
    },
    {
      name: 'progressStage',
      label: 'Current Stage',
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
      admin: {
        position: 'sidebar',
        description: 'Selecting Completed automatically marks linked Under Construction properties as Available.',
      },
    },
    {
      name: 'progressPercent',
      label: 'Completion (%)',
      type: 'number',
      required: true,
      min: 0,
      max: 100,
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'expectedCompletion',
      label: 'Expected Finish Date',
      type: 'date',
      admin: { position: 'sidebar' },
    },
    {
      name: 'slug',
      label: 'Web Page Link Slug (Auto)',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Created automatically from the name if left blank.',
      },
    },
  ],
}
