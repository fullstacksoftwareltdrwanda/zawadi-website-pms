import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import SubscribersClient, { type SubscriberRow } from '@/components/control-room/SubscribersClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomSubscribersPage() {
  const { payload } = await requireControlRoomUser()

  const res = await payload.find({
    collection: 'subscribers',
    sort: '-createdAt',
    limit: 500,
    depth: 0,
    overrideAccess: true,
  })

  const items: SubscriberRow[] = res.docs.map((s: any) => ({
    id: String(s.id),
    email: String(s.email || ''),
    name: String(s.name || ''),
    locale: String(s.locale || 'en'),
    status: s.status || 'pending',
    createdAt: s.createdAt,
  }))

  return <SubscribersClient initialItems={items} />
}
