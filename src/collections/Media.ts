import type { CollectionConfig } from 'payload'
import crypto from 'node:crypto'
import path from 'node:path'
import { isAdmin, throwValidationError } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024 // 25 MB (Section 7.2)

export const Media: CollectionConfig = {
  slug: 'media',
  upload: {
    staticDir: process.env.MEDIA_PRIVATE_DIR || './storage/private-media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'],
    adminThumbnail: ({ doc }: any) => {
      const thumb = Array.isArray(doc?.derivatives)
        ? doc.derivatives.find((d: any) => d.size === 'thumb' && d.format === 'webp')
        : null
      return thumb?.url || '/brand/icon.svg'
    },
  },
  admin: {
    useAsTitle: 'alt',
    group: 'Website',
    defaultColumns: ['alt', 'usage', 'processingStatus', 'updatedAt'],
  },
  access: {
    // Section 8.5: Disable Payload static file route for private collections; use /api/private-media/[id]
    read: ({ req, isReadingStaticFile }) => {
      if (isReadingStaticFile) return false
      return isAdmin({ req })
    },
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeOperation: [
      ({ args, operation }) => {
        if ((operation === 'create' || operation === 'update') && (args as any)?.req?.file?.name) {
          const origName = String((args as any).req.file.name)
          const rawExt = path.extname(origName).toLowerCase()
          const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'].includes(rawExt)
            ? rawExt
            : '.jpg'
          ;(args as any).req.file.name = `${crypto.randomUUID()}${safeExt}`
        }
        return args
      },
    ],
    beforeValidate: [
      ({ data, req }) => {
        if (!data) return data

        const fileSize = (req as any)?.file?.size || data.filesize
        if (fileSize && fileSize > MAX_UPLOAD_BYTES) {
          throwValidationError('media', 'filesize', 'File exceeds the 25 MB upload limit.', req)
        }

        const usage = data.usage || 'property'
        if ((usage === 'property' || usage === 'development') && (!data.alt || !String(data.alt).trim())) {
          // Provide helpful validation message matching Section 7.2
          throwValidationError(
            'media',
            'alt',
            'Alt text is required for property and development photos.',
            req
          )
        }

        return data
      },
    ],
    beforeChange: [
      ({ data, originalDoc, operation, context }) => {
        if (!data || context?.skipMediaHook) return data
        if (
          operation === 'create' ||
          data.filename !== originalDoc?.filename ||
          data.usage !== originalDoc?.usage
        ) {
          data.processingStatus = 'queued'
          data.processingError = ''
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, req, operation, context }) => {
        if (context?.skipMediaHook) return doc
        let finalDoc = doc
        if (doc.processingStatus === 'queued') {
          const { runMediaProcessForDoc } = await import('@/jobs/runners')
          finalDoc = (await runMediaProcessForDoc(req.payload, doc, req)) || doc
        }
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: operation === 'create' ? 'create' : 'update',
          collection: 'media',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Uploaded' : 'Updated'} media (${doc.usage}): ${doc.filename || doc.id}`,
        })
        safeRevalidateTags(
          CACHE_TAGS.properties,
          CACHE_TAGS.developments,
          CACHE_TAGS.pages,
          CACHE_TAGS.team,
          CACHE_TAGS.testimonials,
          CACHE_TAGS.settings
        )
        return finalDoc
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        const { deleteMediaAssets } = await import('@/lib/media')
        deleteMediaAssets(doc.id, doc.filename)
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'delete',
          collection: 'media',
          documentId: doc.id,
          summary: `Deleted media ${doc.filename || doc.id}`,
        })
        safeRevalidateTags(
          CACHE_TAGS.properties,
          CACHE_TAGS.developments,
          CACHE_TAGS.pages,
          CACHE_TAGS.team,
          CACHE_TAGS.testimonials,
          CACHE_TAGS.settings
        )
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      localized: true,
      required: false,
      admin: {
        description: 'Required for property and development photos (describes the image cleanly).',
      },
    },
    {
      name: 'usage',
      type: 'select',
      required: true,
      options: [
        { label: 'Property Photo (Watermarked)', value: 'property' },
        { label: 'Development Photo (Watermarked)', value: 'development' },
        { label: 'Team Member Photo', value: 'team' },
        { label: 'Testimonial Photo', value: 'testimonial' },
        { label: 'General / Block Photo', value: 'general' },
      ],
      defaultValue: 'property',
    },
    {
      name: 'derivatives',
      type: 'array',
      admin: {
        readOnly: true,
      },
      fields: [
        { name: 'size', type: 'text' },
        { name: 'format', type: 'text' },
        { name: 'url', type: 'text' },
        { name: 'width', type: 'number' },
        { name: 'height', type: 'number' },
      ],
    },
    {
      name: 'processingStatus',
      type: 'select',
      defaultValue: 'queued',
      options: [
        { label: 'Queued', value: 'queued' },
        { label: 'Ready', value: 'ready' },
        { label: 'Failed', value: 'failed' },
      ],
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'processingError',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
  ],
}
