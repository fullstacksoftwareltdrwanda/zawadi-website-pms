import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

function normalizeId(val: unknown): number | string | null {
  if (val === undefined || val === null || val === '') return null
  const s = String(val).trim()
  if (!s) return null
  return /^\d+$/.test(s) ? Number(s) : s
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  try {
    const { id } = await context.params
    const body = await req.json()
    const data: Record<string, any> = {}
    if (typeof body.title === 'string') data.title = body.title.trim()
    if (typeof body.category === 'string') data.category = body.category
    if (typeof body.authorName === 'string') data.authorName = body.authorName.trim()
    if (typeof body.excerpt === 'string') data.excerpt = body.excerpt.trim()
    if (typeof body.content === 'string') data.content = body.content
    if ('coverId' in body) data.cover = normalizeId(body.coverId)
    if (Array.isArray(body.galleryIds)) {
      data.gallery = body.galleryIds
        .map((gid: any) => normalizeId(gid))
        .filter((gid: any): gid is number | string => gid !== null)
        .map((photo: number | string) => ({ photo }))
    }
    if (typeof body.youtubeUrl === 'string') data.youtubeUrl = body.youtubeUrl.trim()
    if (typeof body.instagramUrl === 'string') data.instagramUrl = body.instagramUrl.trim()
    if (typeof body.published === 'boolean') data.published = body.published

    const updated = await auth.payload.update({
      collection: 'posts',
      id,
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: data as any,
    })

    const frData: Record<string, any> = {}
    if (typeof body.titleFr === 'string' && body.titleFr.trim()) frData.title = body.titleFr.trim()
    if (typeof body.excerptFr === 'string' && body.excerptFr.trim()) frData.excerpt = body.excerptFr.trim()
    if (typeof body.contentFr === 'string' && body.contentFr.trim()) frData.content = body.contentFr
    if (Object.keys(frData).length > 0) {
      await auth.payload.update({
        collection: 'posts',
        id,
        locale: 'fr',
        user: auth.user,
        overrideAccess: true,
        data: frData as any,
      })
    }

    return NextResponse.json({ id: updated.id, item: updated })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not update blog post.') },
      { status: 400 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  try {
    const { id } = await context.params
    await auth.payload.delete({
      collection: 'posts',
      id,
      user: auth.user,
      overrideAccess: true,
    })
    return NextResponse.json({ deleted: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not delete blog post.') },
      { status: 400 }
    )
  }
}
