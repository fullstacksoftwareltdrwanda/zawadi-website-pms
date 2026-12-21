import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  const res = await auth.payload.find({
    collection: 'features',
    locale: 'en',
    sort: 'sort,name',
    limit: 200,
    overrideAccess: true,
  })
  return NextResponse.json({ items: res.docs })
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  try {
    const body = await req.json()
    if (!body?.name?.trim()) {
      return NextResponse.json({ error: 'Name is required.' }, { status: 400 })
    }

    const kind = ['feature', 'amenity', 'ideal_for'].includes(body.kind) ? body.kind : 'feature'
    const created = await auth.payload.create({
      collection: 'features',
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: {
        name: body.name.trim(),
        kind,
        icon: body.icon || 'shield-check',
        sort: Number(body.sort) || 0,
      },
    })

    if (body.nameFr?.trim()) {
      await auth.payload.update({
        collection: 'features',
        id: created.id,
        locale: 'fr',
        user: auth.user,
        overrideAccess: true,
        data: { name: body.nameFr.trim() },
      })
    }

    return NextResponse.json({ item: created }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not add item.') },
      { status: 400 }
    )
  }
}
