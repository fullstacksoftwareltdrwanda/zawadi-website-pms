import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import { extractMediaSources } from '@/lib/media-utils'
import AdminTestimonialsClient from '@/components/admin/AdminTestimonialsClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomTestimonialsPage() {
  const { payload } = await requireControlRoomUser()

  const [enRes, frRes] = await Promise.all([
    payload.find({
      collection: 'testimonials',
      locale: 'en',
      sort: '-updatedAt',
      limit: 100,
      depth: 1,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'testimonials',
      locale: 'fr',
      sort: '-updatedAt',
      limit: 100,
      depth: 0,
      overrideAccess: true,
    }),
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

  return <AdminTestimonialsClient initialItems={items} />
}
