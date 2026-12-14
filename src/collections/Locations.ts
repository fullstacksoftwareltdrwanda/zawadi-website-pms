import type { CollectionConfig } from 'payload'
import { isAdmin, throwValidationError } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

export const Locations: CollectionConfig = {
  slug: 'locations',
  labels: {
    singular: 'District & Sector',
    plural: 'Districts & Sectors',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Properties',
    description:
      'All 30 districts are already set up. Use this section mainly to add new sectors under a district.',
    defaultColumns: ['name', 'level', 'parent'],
  },
  access: {
    read: ({ req }) => {
      if (req.user && (req.user as any).mustChangePassword) return false
      return true
    },
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      async ({ data, req, originalDoc }) => {
        if (!data) return data
        const incomingSlug = typeof data.slug === 'string' ? data.slug.trim() : ''
        const existingSlug = typeof originalDoc?.slug === 'string' ? originalDoc.slug.trim() : ''
        const effectiveName = data.name ?? originalDoc?.name
        if (!incomingSlug && !existingSlug && effectiveName) {
          data.slug =
            String(effectiveName)
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '') || 'location'
        }

        const level = data.level || originalDoc?.level
        const parent = data.parent ?? originalDoc?.parent
        if ((level === 'district' || level === 'sector') && !parent) {
          throwValidationError('locations', 'parent', `Parent location is required for ${level}s.`, req)
        }

        if (data.slug && level) {
          const existing = await req.payload.find({
            collection: 'locations',
            where: {
              and: [
                { slug: { equals: data.slug } },
                { level: { equals: level } },
                ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
              ],
            },
            limit: 1,
            overrideAccess: true,
          })
          if (existing.totalDocs > 0) {
            throwValidationError(
              'locations',
              'slug',
              `Location slug "${data.slug}" already exists at level ${level}.`,
              req
            )
          }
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
          collection: 'locations',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} ${doc.level}: ${doc.name}`,
        })
        safeRevalidateTags(CACHE_TAGS.locations, CACHE_TAGS.properties, CACHE_TAGS.developments)
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'locations',
          documentId: doc.id,
          summary: `Deleted ${doc.level}: ${doc.name}`,
        })
        safeRevalidateTags(CACHE_TAGS.locations, CACHE_TAGS.properties, CACHE_TAGS.developments)
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          label: 'Location Name',
          type: 'text',
          required: true,
        },
        {
          name: 'level',
          label: 'Level',
          type: 'select',
          required: true,
          defaultValue: 'sector',
          options: [
            { label: 'Province', value: 'province' },
            { label: 'District', value: 'district' },
            { label: 'Sector', value: 'sector' },
          ],
        },
      ],
    },
    {
      name: 'parent',
      label: 'Parent Province or District',
      type: 'relationship',
      relationTo: 'locations',
      filterOptions: ({ data, siblingData }) => {
        const level = (siblingData as any)?.level ?? (data as any)?.level
        if (level === 'district') return { level: { equals: 'province' } }
        if (level === 'sector') return { level: { equals: 'district' } }
        return true
      },
      admin: {
        condition: (data) => data.level === 'district' || data.level === 'sector',
        description: 'Pick the District (when adding a Sector) or Province (when adding a District).',
      },
    },
    {
      name: 'slug',
      label: 'Web Filter Slug (Auto)',
      type: 'text',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Created automatically from the name if left blank.',
      },
    },
  ],
}
