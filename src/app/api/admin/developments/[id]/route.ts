import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

function normalizeId(val: unknown): number | string | null {
  if (val === undefined || val === null || val === '') return null
  const s = String(val).trim()
  if (!s) return null
  return /^\d+$/.test(s) ? Number(s) : s
}

function serializeUpdates(updates: unknown) {
  if (!Array.isArray(updates)) return undefined
  return updates
    .filter((u: any) => u && String(u.title || '').trim())
    .map((u: any) => ({
      date: u.date || new Date().toISOString().slice(0, 10),
      title: String(u.title).trim(),
      body: typeof u.body === 'string' ? u.body : '',
      photos: Array.isArray(u.photoIds)
        ? u.photoIds
            .map((pid: any) => normalizeId(pid))
            .filter((pid: any): pid is number | string => pid !== null)
            .map((photo: number | string) => ({ photo }))
        : [],
    }))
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
    if (typeof body.name === 'string') data.name = body.name.trim()
    if (typeof body.description === 'string') data.description = body.description
    if ('district' in body) data.district = normalizeId(body.district)
    if ('sector' in body) data.sector = normalizeId(body.sector)
    if ('coverId' in body) data.cover = normalizeId(body.coverId)
    if (typeof body.progressStage === 'string') data.progressStage = body.progressStage
    if (body.progressPercent !== undefined) {
      data.progressPercent = Math.min(100, Math.max(0, Number(body.progressPercent) || 0))
    }
    if ('expectedCompletion' in body) data.expectedCompletion = body.expectedCompletion || null
    if (typeof body.published === 'boolean') data.published = body.published
    const updates = serializeUpdates(body.updates)
    if (updates !== undefined) data.updates = updates

    const updated = await auth.payload.update({
      collection: 'developments',
      id,
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: data as any,
    })

    const frData: Record<string, any> = {}
    if (body.nameFr?.trim()) frData.name = body.nameFr.trim()
    if (body.descriptionFr?.trim()) frData.description = body.descriptionFr
    if (Object.keys(frData).length > 0) {
      await auth.payload.update({
        collection: 'developments',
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
      { error: extractErrorMessage(err, 'Could not update development.') },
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
      collection: 'developments',
      id,
      user: auth.user,
      overrideAccess: true,
    })
    return NextResponse.json({ deleted: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not delete development.') },
      { status: 400 }
    )
  }
}
