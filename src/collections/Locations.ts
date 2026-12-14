import type { CollectionConfig } from 'payload'
import { isAdmin, throwValidationError } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

export const Locations: CollectionConfig = {
  slug: 'locations',
  admin: {
    useAsTitle: 'name',
    group: 'Properties',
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
        if (!data.slug && data.name) {
          data.slug = String(data.name)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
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
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      index: true,
    },
    {
      name: 'level',
      type: 'select',
      required: true,
      options: [
        { label: 'Province', value: 'province' },
        { label: 'District', value: 'district' },
        { label: 'Sector', value: 'sector' },
      ],
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'locations',
      admin: {
        condition: (data) => data.level === 'district' || data.level === 'sector',
        description: 'District requires a Province; Sector requires a District.',
      },
    },
  ],
}
