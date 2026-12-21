import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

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
    if (typeof body.name === 'string' && body.name.trim()) data.name = body.name.trim()
    if (['feature', 'amenity', 'ideal_for'].includes(body.kind)) data.kind = body.kind
    if (typeof body.icon === 'string' && body.icon) data.icon = body.icon
    if (body.sort !== undefined) data.sort = Number(body.sort) || 0

    const updated = await auth.payload.update({
      collection: 'features',
      id,
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: data as any,
    })

    return NextResponse.json({ item: updated })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not update item.') },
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
      collection: 'features',
      id,
      user: auth.user,
      overrideAccess: true,
    })
    return NextResponse.json({ deleted: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not delete item.') },
      { status: 400 }
    )
  }
}
