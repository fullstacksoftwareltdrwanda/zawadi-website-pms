import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

const ALLOWED_STATUSES = ['new', 'in_conversation', 'confirmed', 'completed', 'cancelled'] as const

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
    if (ALLOWED_STATUSES.includes(body?.status)) {
      data.status = body.status
    }
    if (typeof body?.adminNote === 'string') {
      data.adminNote = body.adminNote
    }

    const updated = await auth.payload.update({
      collection: 'intents',
      id,
      user: auth.user,
      overrideAccess: true,
      data,
    })

    return NextResponse.json({ item: updated })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not update request.') },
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
      collection: 'intents',
      id,
      user: auth.user,
      overrideAccess: true,
    })
    return NextResponse.json({ deleted: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not delete request.') },
      { status: 400 }
    )
  }
}
