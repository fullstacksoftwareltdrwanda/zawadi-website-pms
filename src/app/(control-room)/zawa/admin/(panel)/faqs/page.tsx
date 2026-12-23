import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import AdminFaqsClient from '@/components/admin/AdminFaqsClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomFaqsPage() {
  const { payload } = await requireControlRoomUser()

  const [enRes, frRes] = await Promise.all([
    payload.find({
      collection: 'faqs',
      locale: 'en',
      sort: 'sort,-updatedAt',
      limit: 200,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'faqs',
      locale: 'fr',
      sort: 'sort,-updatedAt',
      limit: 200,
      overrideAccess: true,
    }),
  ])

  const frMap = new Map<string, any>()
  for (const doc of frRes.docs as any[]) {
    frMap.set(String(doc.id), doc)
  }

  const items = enRes.docs.map((doc: any) => {
    const fr = frMap.get(String(doc.id))
    return {
      id: String(doc.id),
      question: typeof doc.question === 'string' ? doc.question : '',
      answer: typeof doc.answer === 'string' ? doc.answer : '',
      questionFr: fr && fr.question !== doc.question ? String(fr.question || '') : '',
      answerFr: fr && fr.answer !== doc.answer ? String(fr.answer || '') : '',
      category: doc.category || 'general',
      sort: Number(doc.sort) || 0,
      published: doc.published !== false,
    }
  })

  return <AdminFaqsClient initialItems={items} />
}
