import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import ContactsClient, { type ContactRow } from '@/components/control-room/ContactsClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomContactsPage() {
  const { payload } = await requireControlRoomUser()

  const res = await payload.find({
    collection: 'inquiries',
    sort: '-createdAt',
    limit: 200,
    depth: 1,
    overrideAccess: true,
  })

  const items: ContactRow[] = res.docs.map((d: any) => ({
    id: String(d.id),
    name: String(d.name || 'Visitor'),
    email: String(d.email || ''),
    phone: String(d.phone || ''),
    type: d.type === 'meeting' ? 'meeting' : 'inquiry',
    preferredTime: String(d.preferredTime || ''),
    message: String(d.message || ''),
    propertyTitle:
      d.property && typeof d.property === 'object'
        ? String(d.property.title || d.property.reference || '')
        : '',
    status: d.status === 'handled' ? 'handled' : 'new',
    createdAt: d.createdAt,
  }))

  return <ContactsClient initialItems={items} />
}
