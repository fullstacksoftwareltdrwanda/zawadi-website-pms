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
    if (!body?.name?.trim() || !body?.role?.trim()) {
      return NextResponse.json({ error: 'Name and role are required.' }, { status: 400 })
    }

    const created = await auth.payload.create({
      collection: 'team-members',
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: {
        name: body.name.trim(),
        role: body.role.trim(),
        bio: typeof body.bio === 'string' ? body.bio.trim() : '',
        photo: normalizeId(body.photoId) as any,
        sort: Number(body.sort) || 0,
        published: Boolean(body.published),
      },
    })

    if (body.roleFr?.trim() || body.bioFr?.trim()) {
      await auth.payload.update({
        collection: 'team-members',
        id: created.id,
        locale: 'fr',
        user: auth.user,
        overrideAccess: true,
        data: {
          role: (body.roleFr || body.role).trim(),
          ...(body.bioFr?.trim() ? { bio: body.bioFr.trim() } : {}),
        },
      })
    }

    return NextResponse.json({ item: created }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not add team member.') },
      { status: 400 }
    )
  }
}
