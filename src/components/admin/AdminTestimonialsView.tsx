import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { extractMediaSources } from '@/lib/media-utils'
import AdminTestimonialsClient from './AdminTestimonialsClient'

export default async function AdminTestimonialsView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult?.req?.user
  const payload = initPageResult?.req?.payload
  if (!user || !payload) redirect('/zawa/admin/login')

  const [enRes, frRes] = await Promise.all([
    payload.find({ collection: 'testimonials', locale: 'en', sort: '-updatedAt', limit: 100, depth: 1, overrideAccess: true }),
    payload.find({ collection: 'testimonials', locale: 'fr', sort: '-updatedAt', limit: 100, depth: 0, overrideAccess: true }),
  ])

  const frMap = new Map<string, any>()
  for (const doc of frRes.docs as any[]) frMap.set(String(doc.id), doc)

  const items = enRes.docs.map((t: any) => {
    const fr = frMap.get(String(t.id)) || {}
    const ph = t.photo && typeof t.photo === 'object' ? t.photo : null
    const src = extractMediaSources(ph, t.authorName || 'Client')
    return {
      id: String(t.id),
      authorName: String(t.authorName || ''),
      authorRole: typeof t.authorRole === 'string' ? t.authorRole : '',
      authorRoleFr:
        typeof fr.authorRole === 'string' && fr.authorRole !== t.authorRole ? fr.authorRole : '',
      quote: typeof t.quote === 'string' ? t.quote : '',
      quoteFr: typeof fr.quote === 'string' && fr.quote !== t.quote ? fr.quote : '',
      published: Boolean(t.published),
      photo: ph
        ? {
            id: String(ph.id),
            alt: ph.alt || t.authorName || 'Client photo',
            thumbUrl: src?.thumbUrl || `/api/private-media/${ph.id}`,
          }
        : null,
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
      <AdminTestimonialsClient initialItems={items} />
    </DefaultTemplate>
  )
}
