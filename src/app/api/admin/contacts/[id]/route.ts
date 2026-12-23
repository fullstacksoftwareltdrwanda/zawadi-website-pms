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
    const status = body?.status === 'handled' || body?.status === 'read' ? 'handled' : 'new'

    const updated = await auth.payload.update({
      collection: 'inquiries',
      id,
      user: auth.user,
      overrideAccess: true,
      data: { status },
    })

    return NextResponse.json({ item: updated })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not update message.') },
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
      collection: 'inquiries',
      id,
      user: auth.user,
      overrideAccess: true,
    })
    return NextResponse.json({ deleted: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not delete message.') },
      { status: 400 }
    )
  }
}
