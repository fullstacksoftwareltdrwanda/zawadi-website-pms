import type { CollectionConfig } from 'payload'
import fs from 'node:fs'
import path from 'node:path'
import { isAdmin, throwValidationError } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { computeLeaseStatus, nextPropertyStatusFromLeases } from '@/lib/pms-rules'

const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024 // 10 MB (Section 7.20)

export const Owners: CollectionConfig = {
  slug: 'owners',
  admin: {
    useAsTitle: 'name',
    group: 'Management',
    defaultColumns: ['name', 'phone', 'email'],
    components: {
      edit: {
        beforeDocumentControls: ['/components/admin/OwnerReportActions'],
      },
    },
  },
  access: {
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, req, operation }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: operation === 'create' ? 'create' : 'update',
          collection: 'owners',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} owner ${doc.name}`,
        })
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'owners',
          documentId: doc.id,
          summary: `Deleted owner ${doc.name}`,
        })
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'phone', type: 'text', required: true },
    { name: 'email', type: 'email' },
    { name: 'notes', type: 'textarea' },
  ],
}

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  admin: {
    useAsTitle: 'name',
    group: 'Management',
    defaultColumns: ['name', 'phone', 'email'],
  },
  access: {
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, req, operation }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: operation === 'create' ? 'create' : 'update',
          collection: 'tenants',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} tenant ${doc.name}`,
        })
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'tenants',
          documentId: doc.id,
          summary: `Deleted tenant ${doc.name}`,
        })
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'phone', type: 'text', required: true },
    { name: 'email', type: 'email' },
    { name: 'notes', type: 'textarea' },
  ],
}

export const Units: CollectionConfig = {
  slug: 'units',
  admin: {
    useAsTitle: 'label',
    group: 'Management',
    defaultColumns: ['label', 'property', 'floor', 'status'],
  },
  access: {
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, req, operation }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: operation === 'create' ? 'create' : 'update',
          collection: 'units',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} unit ${doc.label}`,
        })
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'units',
          documentId: doc.id,
          summary: `Deleted unit ${doc.label}`,
        })
      },
    ],
  },
  fields: [
    { name: 'property', type: 'relationship', relationTo: 'properties', required: true },
    { name: 'label', type: 'text', required: true },
    { name: 'floor', type: 'text' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'vacant',
      options: [
        { label: 'Vacant', value: 'vacant' },
        { label: 'Occupied', value: 'occupied' },
        { label: 'Reserved', value: 'reserved' },
        { label: 'Maintenance', value: 'maintenance' },
      ],
    },
    { name: 'notes', type: 'textarea' },
  ],
}

export const Leases: CollectionConfig = {
  slug: 'leases',
  admin: {
    useAsTitle: 'id',
    group: 'Management',
    defaultColumns: ['property', 'tenant', 'startDate', 'endDate', 'rentAmount', 'status'],
  },
  access: {
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data, originalDoc, req }) => {
        if (!data) return data
        const startRaw = data.startDate ?? originalDoc?.startDate
        const endRaw = data.endDate ?? originalDoc?.endDate
        if (!startRaw || !endRaw) return data

        const start = new Date(startRaw)
        const end = new Date(endRaw)
        if (end <= start) {
          throwValidationError(
            'leases',
            'endDate',
            'Lease end date must be after the start date.',
            req
          )
        }

        data.status = computeLeaseStatus(start, end)
        return data
      },
    ],
    afterChange: [
      async ({ doc, req, operation }) => {
        if (doc.property) {
          const propId = typeof doc.property === 'object' ? doc.property.id : doc.property
          const property = await req.payload
            .findByID({
              collection: 'properties',
              id: propId,
              depth: 0,
              overrideAccess: true,
            })
            .catch(() => null)

          if (property) {
            const activeLeases = await req.payload.find({
              collection: 'leases',
              where: {
                and: [
                  { property: { equals: propId } },
                  { status: { equals: 'active' } },
                ],
              },
              limit: 1,
              overrideAccess: true,
            })

            const nextStatus = nextPropertyStatusFromLeases({
              listingCategory: property.listingCategory,
              currentPropertyStatus: property.status,
              activeLeaseCount: activeLeases.totalDocs,
            })

            if (nextStatus !== property.status) {
              await req.payload.update({
                collection: 'properties',
                id: propId,
                req,
                depth: 0,
                overrideAccess: true,
                data: { status: nextStatus as any },
              })
            }
          }
        }

        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: operation === 'create' ? 'create' : 'update',
          collection: 'leases',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} lease #${doc.id} (${doc.status})`,
        })
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'leases',
          documentId: doc.id,
          summary: `Deleted lease #${doc.id}`,
        })
      },
    ],
  },
  fields: [
    { name: 'property', type: 'relationship', relationTo: 'properties', required: true },
    { name: 'unit', type: 'relationship', relationTo: 'units' },
    { name: 'tenant', type: 'relationship', relationTo: 'tenants', required: true },
    { name: 'startDate', type: 'date', required: true },
    { name: 'endDate', type: 'date', required: true },
    { name: 'rentAmount', type: 'number', required: true, min: 1 },
    { name: 'rentCurrency', type: 'select', options: ['RWF', 'USD'], defaultValue: 'RWF', required: true },
    { name: 'rentPeriod', type: 'select', options: ['monthly', 'yearly'], defaultValue: 'monthly', required: true },
    { name: 'depositAmount', type: 'number', min: 0 },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'upcoming',
      options: ['upcoming', 'active', 'ended'],
      admin: { readOnly: true },
    },
    {
      name: 'reminderSent',
      type: 'checkbox',
      defaultValue: false,
      hidden: true,
    },
    { name: 'notes', type: 'textarea' },
  ],
}

export const Maintenance: CollectionConfig = {
  slug: 'maintenance',
  admin: {
    useAsTitle: 'title',
    group: 'Management',
    defaultColumns: ['title', 'property', 'priority', 'status', 'cost'],
  },
  access: {
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        if (!data) return data
        if (data.status === 'done' && originalDoc?.status !== 'done' && !data.closedAt) {
          data.closedAt = new Date().toISOString()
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
          collection: 'maintenance',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} maintenance "${doc.title}" (${doc.status})`,
        })
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'maintenance',
          documentId: doc.id,
          summary: `Deleted maintenance "${doc.title}"`,
        })
      },
    ],
  },
  fields: [
    { name: 'property', type: 'relationship', relationTo: 'properties', required: true },
    { name: 'unit', type: 'relationship', relationTo: 'units' },
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    {
      name: 'priority',
      type: 'select',
      defaultValue: 'normal',
      options: [
        { label: 'Low', value: 'low' },
        { label: 'Normal', value: 'normal' },
        { label: 'Urgent', value: 'urgent' },
      ],
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'open',
      options: [
        { label: 'Open', value: 'open' },
        { label: 'In Progress', value: 'in_progress' },
        { label: 'Done', value: 'done' },
      ],
      required: true,
    },
    { name: 'vendorName', type: 'text' },
    { name: 'cost', type: 'number', min: 0 },
    { name: 'costCurrency', type: 'select', options: ['RWF', 'USD'], defaultValue: 'RWF' },
    { name: 'openedAt', type: 'date', defaultValue: () => new Date().toISOString() },
    { name: 'closedAt', type: 'date' },
  ],
}

export const Documents: CollectionConfig = {
  slug: 'documents',
  admin: {
    useAsTitle: 'title',
    group: 'Management',
    defaultColumns: ['title', 'property', 'owner', 'tenant', 'createdAt'],
  },
  upload: {
    staticDir: process.env.MEDIA_PRIVATE_DIR || './storage/private-media',
    mimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
    adminThumbnail: () => '/brand/icon.svg',
  },
  access: {
    // Section 8.5: Disable Payload static file serving; downloads go exclusively via /api/private-media/[id]
    read: ({ req, isReadingStaticFile }) => {
      if (isReadingStaticFile) return false
      return isAdmin({ req })
    },
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data, req, originalDoc }) => {
        if (!data) return data
        const fileSize = (req as any)?.file?.size || data.filesize
        if (fileSize && fileSize > MAX_DOCUMENT_BYTES) {
          throwValidationError('documents', 'filesize', 'Document exceeds the 10 MB size limit.', req)
        }

        const hasLink = Boolean(
          data.property ||
            data.lease ||
            data.owner ||
            data.tenant ||
            originalDoc?.property ||
            originalDoc?.lease ||
            originalDoc?.owner ||
            originalDoc?.tenant
        )
        if (!hasLink) {
          throwValidationError(
            'documents',
            'property',
            'A document must be linked to at least one property, lease, owner, or tenant.',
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
          collection: 'documents',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Uploaded' : 'Updated'} private document "${doc.title}"`,
        })
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        if (doc.filename) {
          const privateDir = process.env.MEDIA_PRIVATE_DIR || './storage/private-media'
          const filePath = path.resolve(privateDir, doc.filename)
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath)
          }
        }
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'documents',
          documentId: doc.id,
          summary: `Deleted private document "${doc.title}"`,
        })
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'property', type: 'relationship', relationTo: 'properties' },
    { name: 'lease', type: 'relationship', relationTo: 'leases' },
    { name: 'owner', type: 'relationship', relationTo: 'owners' },
    { name: 'tenant', type: 'relationship', relationTo: 'tenants' },
  ],
}
