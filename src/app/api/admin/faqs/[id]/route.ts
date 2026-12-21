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
    if (typeof body.question === 'string') data.question = body.question.trim()
    if (typeof body.answer === 'string') data.answer = body.answer.trim()
    if (typeof body.category === 'string') data.category = body.category
    if (body.sort !== undefined) data.sort = Number(body.sort) || 0
    if (typeof body.published === 'boolean') data.published = body.published

    const updated = await auth.payload.update({
      collection: 'faqs',
      id,
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: data as any,
    })

    if (typeof body.questionFr === 'string' && body.questionFr.trim()) {
      await auth.payload.update({
        collection: 'faqs',
        id,
        locale: 'fr',
        user: auth.user,
        overrideAccess: true,
        data: {
          question: body.questionFr.trim(),
          ...(body.answerFr?.trim() ? { answer: body.answerFr.trim() } : {}),
        },
      })
    }

    return NextResponse.json({ item: updated })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not update FAQ.') },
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
      collection: 'faqs',
      id,
      user: auth.user,
      overrideAccess: true,
    })
    return NextResponse.json({ deleted: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not delete FAQ.') },
      { status: 400 }
    )
  }
}
