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
    if (!body?.authorName?.trim() || !body?.quote?.trim()) {
      return NextResponse.json(
        { error: 'Client name and review quote are required.' },
        { status: 400 }
      )
    }

    const created = await auth.payload.create({
      collection: 'testimonials',
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: {
        authorName: body.authorName.trim(),
        authorRole: typeof body.authorRole === 'string' ? body.authorRole.trim() : '',
        quote: body.quote.trim(),
        photo: normalizeId(body.photoId) as any,
        published: Boolean(body.published),
      },
    })

    if (body.quoteFr?.trim() || body.authorRoleFr?.trim()) {
      await auth.payload.update({
        collection: 'testimonials',
        id: created.id,
        locale: 'fr',
        user: auth.user,
        overrideAccess: true,
        data: {
          quote: (body.quoteFr || body.quote).trim(),
          ...(body.authorRoleFr?.trim() ? { authorRole: body.authorRoleFr.trim() } : {}),
        },
      })
    }

    return NextResponse.json({ item: created }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not add testimonial.') },
      { status: 400 }
    )
  }
}
