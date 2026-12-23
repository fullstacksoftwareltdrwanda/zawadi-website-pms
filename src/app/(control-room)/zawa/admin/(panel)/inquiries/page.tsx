import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import InquiriesClient, {
  type MeetingInquiryRow,
  type WhatsAppIntentRow,
} from '@/components/control-room/InquiriesClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomInquiriesPage() {
  const { payload } = await requireControlRoomUser()

  const [intentsRes, meetingsRes] = await Promise.all([
    payload.find({
      collection: 'intents',
      sort: '-createdAt',
      limit: 200,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'inquiries',
      where: { type: { equals: 'meeting' } },
      sort: '-createdAt',
      limit: 200,
      depth: 1,
      overrideAccess: true,
    }),
  ])

  const intents: WhatsAppIntentRow[] = intentsRes.docs.map((d: any) => ({
    id: String(d.id),
    type: d.type === 'booking' ? 'booking' : 'visit',
    reference: String(d.referenceSnapshot || ''),
    propertyTitle: String(d.titleSnapshot || 'Property'),
    location: String(d.locationSnapshot || ''),
    fee: Number(d.feeSnapshot) || 0,
    feeCurrency: String(d.feeCurrency || 'RWF'),
    status: d.status || 'new',
    adminNote: String(d.adminNote || ''),
    locale: String(d.locale || 'en'),
    deviceType: String(d.deviceType || 'other'),
    createdAt: d.createdAt,
  }))

  const meetings: MeetingInquiryRow[] = meetingsRes.docs.map((d: any) => ({
    id: String(d.id),
    name: String(d.name || 'Visitor'),
    email: String(d.email || ''),
    phone: String(d.phone || ''),
    propertyTitle:
      d.property && typeof d.property === 'object'
        ? String(d.property.title || d.property.reference || '')
        : '',
    preferredTime: String(d.preferredTime || ''),
    message: String(d.message || ''),
    status: d.status === 'handled' ? 'handled' : 'new',
    createdAt: d.createdAt,
  }))

  return <InquiriesClient initialIntents={intents} initialMeetings={meetings} />
}
