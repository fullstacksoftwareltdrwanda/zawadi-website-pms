import type { CollectionConfig } from 'payload'
import crypto from 'node:crypto'
import path from 'node:path'
import { isAdmin, throwValidationError } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024 // 25 MB (Section 7.2)

const USAGE_DEFAULT_ALTS: Record<string, string> = {
  property: 'ZAWADI HOMES property photo',
  development: 'ZAWADI HOMES development photo',
  team: 'ZAWADI HOMES team portrait',
  testimonial: 'ZAWADI HOMES client photo',
  general: 'ZAWADI HOMES website image',
}

function buildFriendlyAlt(originalName: string | undefined, usage: string): string {
  if (originalName) {
    const base = path.basename(originalName, path.extname(originalName))
    const cleaned = base
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    // Ignore purely numeric / camera-style IDs such as IMG_1234 or UUIDs
    const looksGeneric =
      !cleaned ||
      cleaned.length < 3 ||
      /^(img|dsc|pxl|photo|image|whatsapp|screenshot)[\s0-9a-f-]*$/i.test(cleaned) ||
      /^[0-9a-f]{8,}$/i.test(cleaned.replace(/\s+/g, ''))
    if (!looksGeneric) {
      return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
    }
  }
  return USAGE_DEFAULT_ALTS[usage] || 'ZAWADI HOMES photo'
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Photo',
    plural: 'Photos & Images',
  },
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
    description:
      'Upload photos here or directly inside a property. Property and development photos are resized and watermarked automatically.',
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
          ;(args as any).req.context = {
            ...((args as any).req.context || {}),
            originalUploadName: origName,
          }
          ;(args as any).req.file.name = `${crypto.randomUUID()}${safeExt}`
        }
        return args
      },
    ],
    beforeValidate: [
      ({ data, req, originalDoc }) => {
        if (!data) return data

        const fileSize = (req as any)?.file?.size || data.filesize
        if (fileSize && fileSize > MAX_UPLOAD_BYTES) {
          throwValidationError('media', 'filesize', 'File exceeds the 25 MB upload limit.', req)
        }

        const usage = String(data.usage || originalDoc?.usage || 'property')
        const currentAlt = typeof data.alt === 'string' ? data.alt.trim() : ''
        const existingAlt = typeof originalDoc?.alt === 'string' ? originalDoc.alt.trim() : ''
        if (!currentAlt && !existingAlt) {
          const origName = (req as any)?.context?.originalUploadName as string | undefined
          data.alt = buildFriendlyAlt(origName, usage)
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
      name: 'usage',
      label: 'Where is this photo used?',
      type: 'select',
      required: true,
      options: [
        { label: 'Property Listing Photo (Watermarked automatically)', value: 'property' },
        { label: 'Development Photo (Watermarked automatically)', value: 'development' },
        { label: 'Team Member Portrait (No watermark)', value: 'team' },
        { label: 'Client Testimonial Photo (No watermark)', value: 'testimonial' },
        { label: 'Website Page / Banner Photo (No watermark)', value: 'general' },
      ],
      defaultValue: 'property',
    },
    {
      name: 'alt',
      label: 'Photo Description (Optional — auto-filled if left blank)',
      type: 'text',
      localized: true,
      required: false,
      admin: {
        description:
          'Short label describing the photo (for example: "Kibagabaga Villa Living Room"). Leave blank to fill automatically.',
      },
    },
    {
      type: 'collapsible',
      label: 'Generated Web Sizes (Automatic)',
      admin: {
        initCollapsed: true,
        condition: (data) => Boolean(data?.id),
        description: 'AVIF and WebP sizes created automatically for fast loading.',
      },
      fields: [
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
      ],
    },
    {
      name: 'processingStatus',
      label: 'Processing Status',
      type: 'select',
      defaultValue: 'queued',
      options: [
        { label: 'Queued', value: 'queued' },
        { label: 'Ready', value: 'ready' },
        { label: 'Failed', value: 'failed' },
      ],
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'processingError',
      label: 'Processing Error',
      type: 'text',
      admin: {
        position: 'sidebar',
        readOnly: true,
        condition: (data) => data?.processingStatus === 'failed',
      },
    },
  ],
}
