import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import { extractMediaSources } from '@/lib/media-utils'
import AdminTeamClient from '@/components/admin/AdminTeamClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomTeamPage() {
  const { payload } = await requireControlRoomUser()

  const [enRes, frRes] = await Promise.all([
    payload.find({
      collection: 'team-members',
      locale: 'en',
      sort: 'sort,name',
      limit: 100,
      depth: 1,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'team-members',
      locale: 'fr',
      sort: 'sort,name',
      limit: 100,
      depth: 0,
      overrideAccess: true,
    }),
  ])

  const frMap = new Map<string, any>()
  for (const doc of frRes.docs as any[]) frMap.set(String(doc.id), doc)

  const items = enRes.docs.map((m: any) => {
    const fr = frMap.get(String(m.id)) || {}
    const ph = m.photo && typeof m.photo === 'object' ? m.photo : null
    const src = extractMediaSources(ph, m.name || 'Team member')
    return {
      id: String(m.id),
      name: String(m.name || ''),
      role: typeof m.role === 'string' ? m.role : '',
      roleFr: typeof fr.role === 'string' && fr.role !== m.role ? fr.role : '',
      bio: typeof m.bio === 'string' ? m.bio : '',
      bioFr: typeof fr.bio === 'string' && fr.bio !== m.bio ? fr.bio : '',
      sort: Number(m.sort) || 0,
      published: Boolean(m.published),
      photo: ph
        ? {
            id: String(ph.id),
            alt: ph.alt || m.name || 'Portrait',
            thumbUrl: src?.thumbUrl || `/api/private-media/${ph.id}`,
          }
        : null,
    }
  })

  return <AdminTeamClient initialItems={items} />
}
