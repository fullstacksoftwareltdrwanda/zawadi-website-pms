import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

function normalizeId(val: unknown): number | string | null {
  if (val === undefined || val === null || val === '') return null
  const s = String(val).trim()
  if (!s) return null
  return /^\d+$/.test(s) ? Number(s) : s
}

function serializeUpdates(updates: unknown) {
  if (!Array.isArray(updates)) return []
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

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  try {
    const body = await req.json()
    if (!body?.name?.trim()) {
      return NextResponse.json({ error: 'Development name is required.' }, { status: 400 })
    }

    const created = await auth.payload.create({
      collection: 'developments',
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: {
        name: String(body.name).trim(),
        description: typeof body.description === 'string' ? body.description : '',
        district: normalizeId(body.district) as any,
        sector: normalizeId(body.sector) as any,
        cover: normalizeId(body.coverId) as any,
        progressStage: body.progressStage || 'foundation',
        progressPercent: Math.min(100, Math.max(0, Number(body.progressPercent) || 0)),
        expectedCompletion: body.expectedCompletion || null,
        published: Boolean(body.published),
        updates: serializeUpdates(body.updates),
      } as any,
    })

    const frData: Record<string, any> = {}
    if (body.nameFr?.trim()) frData.name = body.nameFr.trim()
    if (body.descriptionFr?.trim()) frData.description = body.descriptionFr
    if (Object.keys(frData).length > 0) {
      await auth.payload.update({
        collection: 'developments',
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
      { error: extractErrorMessage(err, 'Could not create development.') },
      { status: 400 }
    )
  }
}
