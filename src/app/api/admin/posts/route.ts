import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

function normalizeId(val: unknown): number | string | null {
  if (val === undefined || val === null || val === '') return null
  const s = String(val).trim()
  if (!s) return null
  return /^\d+$/.test(s) ? Number(s) : s
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  try {
    const body = await req.json()
    if (!body?.title || !String(body.title).trim()) {
      return NextResponse.json({ error: 'Post title is required.' }, { status: 400 })
    }

    const created = await auth.payload.create({
      collection: 'posts',
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: {
        title: String(body.title).trim(),
        category: body.category || 'guides',
        authorName: String(body.authorName || 'ZAWADI HOMES').trim(),
        excerpt: String(body.excerpt || '').trim(),
        content: String(body.content || ''),
        cover: normalizeId(body.coverId) as any,
        gallery: Array.isArray(body.galleryIds)
          ? body.galleryIds
              .map((id: any) => normalizeId(id))
              .filter((id: any): id is number | string => id !== null)
              .map((photo: number | string) => ({ photo }))
          : [],
        youtubeUrl: String(body.youtubeUrl || '').trim(),
        instagramUrl: String(body.instagramUrl || '').trim(),
        published: Boolean(body.published),
      },
    })

    const frData: Record<string, any> = {}
    if (typeof body.titleFr === 'string' && body.titleFr.trim()) frData.title = body.titleFr.trim()
    if (typeof body.excerptFr === 'string' && body.excerptFr.trim()) frData.excerpt = body.excerptFr.trim()
    if (typeof body.contentFr === 'string' && body.contentFr.trim()) frData.content = body.contentFr
    if (Object.keys(frData).length > 0) {
      await auth.payload.update({
        collection: 'posts',
        id: created.id,
        locale: 'fr',
        user: auth.user,
        overrideAccess: true,
        data: frData as any,
      })
    }

    return NextResponse.json({ id: created.id, item: created }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not create blog post.') },
      { status: 400 }
    )
  }
}
