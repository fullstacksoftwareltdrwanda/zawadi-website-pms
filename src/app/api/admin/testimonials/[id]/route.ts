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
    if (typeof body.authorName === 'string') data.authorName = body.authorName.trim()
    if (typeof body.authorRole === 'string') data.authorRole = body.authorRole.trim()
    if (typeof body.quote === 'string') data.quote = body.quote.trim()
    if ('photoId' in body) data.photo = normalizeId(body.photoId)
    if (typeof body.published === 'boolean') data.published = body.published

    const updated = await auth.payload.update({
      collection: 'testimonials',
      id,
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: data as any,
    })

    if (body.quoteFr?.trim() || body.authorRoleFr?.trim()) {
      await auth.payload.update({
        collection: 'testimonials',
        id,
        locale: 'fr',
        user: auth.user,
        overrideAccess: true,
        data: {
          ...(body.quoteFr?.trim() ? { quote: body.quoteFr.trim() } : {}),
          ...(body.authorRoleFr?.trim() ? { authorRole: body.authorRoleFr.trim() } : {}),
        },
      })
    }

    return NextResponse.json({ item: updated })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not update testimonial.') },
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
      collection: 'testimonials',
      id,
      user: auth.user,
      overrideAccess: true,
    })
    return NextResponse.json({ deleted: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not delete testimonial.') },
      { status: 400 }
    )
  }
}
