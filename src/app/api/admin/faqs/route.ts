import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  const res = await auth.payload.find({
    collection: 'faqs',
    locale: 'en',
    sort: 'sort,-updatedAt',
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
    if (!body?.question?.trim() || !body?.answer?.trim()) {
      return NextResponse.json(
        { error: 'Both question and answer are required.' },
        { status: 400 }
      )
    }

    const created = await auth.payload.create({
      collection: 'faqs',
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: {
        question: body.question.trim(),
        answer: body.answer.trim(),
        category: body.category || 'general',
        sort: Number(body.sort) || 0,
        published: body.published !== false,
      },
    })

    if (body.questionFr?.trim() || body.answerFr?.trim()) {
      await auth.payload.update({
        collection: 'faqs',
        id: created.id,
        locale: 'fr',
        user: auth.user,
        overrideAccess: true,
        data: {
          question: (body.questionFr || body.question).trim(),
          answer: (body.answerFr || body.answer).trim(),
        },
      })
    }

    return NextResponse.json({ item: created }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not create FAQ.') },
      { status: 400 }
    )
  }
}
