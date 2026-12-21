import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

const ALLOWED_TYPES = new Set(['properties', 'developments', 'posts', 'team-members'])

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  const { type, id } = await context.params
  if (!ALLOWED_TYPES.has(type)) {
    return NextResponse.json({ error: 'Invalid collection type.' }, { status: 400 })
  }

  try {
    const body = await req.json()
    const updated = await auth.payload.update({
      collection: type as any,
      id,
      user: auth.user,
      overrideAccess: true,
      data: { published: Boolean(body.published) } as any,
    })
    return NextResponse.json({ id: updated.id, published: (updated as any).published })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not update draft.') },
      { status: 400 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  const { type, id } = await context.params
  if (!ALLOWED_TYPES.has(type)) {
    return NextResponse.json({ error: 'Invalid collection type.' }, { status: 400 })
  }

  try {
    await auth.payload.delete({
      collection: type as any,
      id,
      user: auth.user,
      overrideAccess: true,
    })
    return NextResponse.json({ deleted: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not delete draft.') },
      { status: 400 }
    )
  }
}
