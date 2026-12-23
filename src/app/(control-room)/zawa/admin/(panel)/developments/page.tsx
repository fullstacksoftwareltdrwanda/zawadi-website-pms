import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import { extractMediaSources } from '@/lib/media-utils'
import { formatLocationText } from '@/lib/locations'
import AdminDevelopmentsClient from '@/components/admin/AdminDevelopmentsClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomDevelopmentsPage() {
  const { payload } = await requireControlRoomUser()

  const res = await payload.find({
    collection: 'developments',
    locale: 'en',
    sort: '-updatedAt',
    limit: 100,
    depth: 1,
    overrideAccess: true,
  })

  const items = res.docs.map((d: any) => {
    const src = extractMediaSources(d.cover, d.name || 'Development')
    return {
      id: String(d.id),
      slug: d.slug || '',
      name: typeof d.name === 'string' ? d.name : 'Untitled development',
      location: formatLocationText(d.district, d.sector),
      progressStage: d.progressStage || 'foundation',
      progressPercent: Number(d.progressPercent) || 0,
      published: Boolean(d.published),
      thumbUrl:
        src?.thumbUrl ||
        (d.cover && typeof d.cover === 'object' && d.cover.id
          ? `/api/private-media/${d.cover.id}`
          : ''),
    }
  })

  return <AdminDevelopmentsClient initialItems={items} />
}
