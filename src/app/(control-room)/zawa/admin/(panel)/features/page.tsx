import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import AdminFeaturesClient from '@/components/admin/AdminFeaturesClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomFeaturesPage() {
  const { payload } = await requireControlRoomUser()

  const res = await payload.find({
    collection: 'features',
    locale: 'en',
    sort: 'sort,name',
    limit: 200,
    overrideAccess: true,
  })

  const items = res.docs.map((f: any) => ({
    id: String(f.id),
    name: typeof f.name === 'string' ? f.name : f.slug,
    kind: (f.kind || 'feature') as 'feature' | 'amenity' | 'ideal_for',
    icon: f.icon || 'shield-check',
  }))

  return <AdminFeaturesClient initialItems={items} />
}
