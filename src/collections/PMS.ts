import type { CollectionConfig } from 'payload'
import fs from 'node:fs'
import path from 'node:path'
import { isAdmin, throwValidationError } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { computeLeaseStatus, nextPropertyStatusFromLeases } from '@/lib/pms-rules'

const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024 // 10 MB (Section 7.20)

export const Owners: CollectionConfig = {
  slug: 'owners',
  labels: {
    singular: 'Property Owner',
    plural: 'Property Owners',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Management',
    description:
      'Private landlord contacts. Open any saved owner to download or email their monthly PDF report.',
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
    { name: 'name', label: 'Owner Full Name', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'phone', label: 'Phone / WhatsApp', type: 'text', required: true },
        { name: 'email', label: 'Email (Used for PDF Reports)', type: 'email' },
      ],
    },
    { name: 'notes', label: 'Private Notes', type: 'textarea' },
  ],
}

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  labels: {
    singular: 'Tenant',
    plural: 'Tenants',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Management',
    description: 'Private tenant contact directory (never visible on the public website).',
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
    { name: 'name', label: 'Tenant Full Name', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'phone', label: 'Phone / WhatsApp', type: 'text', required: true },
        { name: 'email', label: 'Email (Optional)', type: 'email' },
      ],
    },
    { name: 'notes', label: 'Private Notes', type: 'textarea' },
  ],
}

export const Units: CollectionConfig = {
  slug: 'units',
  labels: {
    singular: 'Unit',
    plural: 'Units',
  },
  admin: {
    useAsTitle: 'label',
    group: 'Management',
    description: 'Optional sub-units (like Apartment 1A, Floor 2) inside a larger property.',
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
    { name: 'property', label: 'Property', type: 'relationship', relationTo: 'properties', required: true },
    {
      type: 'row',
      fields: [
        { name: 'label', label: 'Unit Name / Number (e.g. Apt 2B)', type: 'text', required: true },
        { name: 'floor', label: 'Floor (Optional)', type: 'text' },
        {
          name: 'status',
          label: 'Unit Status',
          type: 'select',
          defaultValue: 'vacant',
          options: [
            { label: 'Vacant', value: 'vacant' },
            { label: 'Occupied', value: 'occupied' },
            { label: 'Reserved', value: 'reserved' },
            { label: 'Maintenance', value: 'maintenance' },
          ],
        },
      ],
    },
    { name: 'notes', label: 'Private Notes', type: 'textarea' },
  ],
}

export const Leases: CollectionConfig = {
  slug: 'leases',
  labels: {
    singular: 'Lease',
    plural: 'Leases',
  },
  admin: {
    useAsTitle: 'id',
    group: 'Management',
    description:
      'Saving an active lease automatically marks a rental property as Occupied and reminds you 60 days before it ends.',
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
    {
      type: 'row',
      fields: [
        { name: 'property', label: 'Property', type: 'relationship', relationTo: 'properties', required: true },
        { name: 'tenant', label: 'Tenant', type: 'relationship', relationTo: 'tenants', required: true },
      ],
    },
    { name: 'unit', label: 'Specific Unit (Optional)', type: 'relationship', relationTo: 'units' },
    {
      type: 'row',
      fields: [
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'rentAmount', label: 'Rent Amount', type: 'number', required: true, min: 1 },
        { name: 'rentCurrency', label: 'Currency', type: 'select', options: ['RWF', 'USD'], defaultValue: 'RWF', required: true },
        { name: 'rentPeriod', label: 'Paid Every', type: 'select', options: [{ label: 'Month', value: 'monthly' }, { label: 'Year', value: 'yearly' }], defaultValue: 'monthly', required: true },
      ],
    },
    { name: 'depositAmount', label: 'Security Deposit (Optional)', type: 'number', min: 0 },
    {
      name: 'status',
      label: 'Lease Status (Auto)',
      type: 'select',
      defaultValue: 'upcoming',
      options: [
        { label: 'Upcoming', value: 'upcoming' },
        { label: 'Active', value: 'active' },
        { label: 'Ended', value: 'ended' },
      ],
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Calculated automatically from Start Date and End Date.',
      },
    },
    {
      name: 'reminderSent',
      type: 'checkbox',
      defaultValue: false,
      hidden: true,
    },
    { name: 'notes', label: 'Private Lease Notes', type: 'textarea' },
  ],
}

export const Maintenance: CollectionConfig = {
  slug: 'maintenance',
  labels: {
    singular: 'Repair & Maintenance',
    plural: 'Repairs & Maintenance',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Management',
    description: 'Track repairs, technicians, and costs. Urgent open items appear on your Dashboard.',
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
    { name: 'title', label: 'What needs fixing?', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'property', label: 'Property', type: 'relationship', relationTo: 'properties', required: true },
        { name: 'unit', label: 'Unit (Optional)', type: 'relationship', relationTo: 'units' },
      ],
    },
    { name: 'description', label: 'Details', type: 'textarea' },
    {
      type: 'row',
      fields: [
        {
          name: 'priority',
          label: 'Urgency',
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
          label: 'Repair Status',
          type: 'select',
          defaultValue: 'open',
          options: [
            { label: 'Open', value: 'open' },
            { label: 'In Progress', value: 'in_progress' },
            { label: 'Done', value: 'done' },
          ],
          required: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'vendorName', label: 'Technician / Vendor (Optional)', type: 'text' },
        { name: 'cost', label: 'Cost (Optional)', type: 'number', min: 0 },
        { name: 'costCurrency', label: 'Currency', type: 'select', options: ['RWF', 'USD'], defaultValue: 'RWF' },
      ],
    },
    { name: 'openedAt', label: 'Opened Date', type: 'date', defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar' } },
    { name: 'closedAt', label: 'Completed Date', type: 'date', admin: { position: 'sidebar' } },
  ],
}

export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: {
    singular: 'Private Document',
    plural: 'Private Documents',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Management',
    description:
      'Store private contracts, receipts, or PDFs (up to 10 MB). Only you can download them while signed in.',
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
    { name: 'title', label: 'Document Name', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'property', label: 'Property (Link at least one below)', type: 'relationship', relationTo: 'properties' },
        { name: 'lease', label: 'Lease', type: 'relationship', relationTo: 'leases' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'owner', label: 'Property Owner', type: 'relationship', relationTo: 'owners' },
        { name: 'tenant', label: 'Tenant', type: 'relationship', relationTo: 'tenants' },
      ],
    },
  ],
}
