import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import AdminFaqsClient from './AdminFaqsClient'

export default async function AdminFaqsView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult?.req?.user
  const payload = initPageResult?.req?.payload
  if (!user || !payload) {
    redirect('/zawa/admin/login')
  }

  const [enRes, frRes] = await Promise.all([
    payload.find({ collection: 'faqs', locale: 'en', sort: 'sort,-updatedAt', limit: 200, overrideAccess: true }),
    payload.find({ collection: 'faqs', locale: 'fr', sort: 'sort,-updatedAt', limit: 200, overrideAccess: true }),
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

  return (
    <DefaultTemplate
      i18n={initPageResult.req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={user}
      viewActions={payload.config.admin?.components?.actions}
      visibleEntities={initPageResult.visibleEntities}
    >
      <AdminFaqsClient initialItems={items} />
    </DefaultTemplate>
  )
}
