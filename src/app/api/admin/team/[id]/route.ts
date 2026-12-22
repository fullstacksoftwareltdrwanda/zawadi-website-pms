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
    if (typeof body.name === 'string') data.name = body.name.trim()
    if (typeof body.role === 'string') data.role = body.role.trim()
    if (typeof body.bio === 'string') data.bio = body.bio.trim()
    if ('photoId' in body) data.photo = normalizeId(body.photoId)
    if (body.sort !== undefined) data.sort = Number(body.sort) || 0
    if (typeof body.published === 'boolean') data.published = body.published

    const updated = await auth.payload.update({
      collection: 'team-members',
      id,
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: data as any,
    })

    if (body.roleFr?.trim() || body.bioFr?.trim()) {
      await auth.payload.update({
        collection: 'team-members',
        id,
        locale: 'fr',
        user: auth.user,
        overrideAccess: true,
        data: {
          ...(body.roleFr?.trim() ? { role: body.roleFr.trim() } : {}),
          ...(body.bioFr?.trim() ? { bio: body.bioFr.trim() } : {}),
        },
      })
    }

    return NextResponse.json({ item: updated })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not update team member.') },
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
      collection: 'team-members',
      id,
      user: auth.user,
      overrideAccess: true,
    })
    return NextResponse.json({ deleted: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not delete team member.') },
      { status: 400 }
    )
  }
}
