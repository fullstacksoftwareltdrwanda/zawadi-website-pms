import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'
import { extractMediaSources } from '@/lib/media-utils'

const VALID_USAGES = new Set(['property', 'development', 'team', 'testimonial', 'blog', 'general'])
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
const MAX_BYTES = 25 * 1024 * 1024

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  try {
    const formData = await req.formData()
    const rawUsage = String(formData.get('usage') || 'property')
    const usage = VALID_USAGES.has(rawUsage) ? rawUsage : 'property'
    const customAlt = String(formData.get('alt') || '').trim()

    const incoming = [
      ...formData.getAll('files'),
      ...formData.getAll('file'),
    ].filter((item): item is File => item instanceof File && item.size > 0)

    if (incoming.length === 0) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 })
    }

    const uploaded: Array<{
      id: number | string
      alt: string
      usage: string
      thumbUrl: string
      cardUrl: string
      status: string
    }> = []
    const failed: Array<{ name: string; error: string }> = []

    for (const file of incoming) {
      if (file.size > MAX_BYTES) {
        failed.push({ name: file.name, error: 'File exceeds the 25 MB limit.' })
        continue
      }
      const mime = file.type || 'image/jpeg'
      if (!ALLOWED_MIME.has(mime.toLowerCase())) {
        failed.push({
          name: file.name,
          error: 'Only JPG, PNG, WebP, or HEIC images are supported.',
        })
        continue
      }

      try {
        const buffer = Buffer.from(await file.arrayBuffer())
        const doc = await auth.payload.create({
          collection: 'media',
          locale: 'en',
          user: auth.user,
          overrideAccess: true,
          data: {
            usage: usage as any,
            ...(customAlt ? { alt: customAlt } : {}),
          },
          file: {
            data: buffer,
            mimetype: mime,
            name: file.name || 'photo.jpg',
            size: buffer.length,
          },
        })

        const sources = extractMediaSources(doc, doc.alt || file.name)
        uploaded.push({
          id: doc.id,
          alt: typeof doc.alt === 'string' ? doc.alt : file.name,
          usage,
          thumbUrl:
            sources?.cardUrl ||
            `/api/private-media/${doc.id}`,
          cardUrl:
            sources?.cardUrl ||
            `/api/private-media/${doc.id}`,
          status: (doc as any).processingStatus || 'ready',
        })
      } catch (err: any) {
        failed.push({
          name: file.name,
          error: extractErrorMessage(err, 'Failed to process image.'),
        })
      }
    }

    if (uploaded.length === 0) {
      return NextResponse.json(
        { error: failed[0]?.error || 'All uploads failed.', failed },
        { status: 400 }
      )
    }

    return NextResponse.json({ uploaded, failed }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Upload failed.') },
      { status: 500 }
    )
  }
}
