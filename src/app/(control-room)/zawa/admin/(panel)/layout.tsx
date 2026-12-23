import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import ControlRoomShell from '@/components/control-room/ControlRoomShell'

export const dynamic = 'force-dynamic'

export default async function ControlRoomPanelLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { payload, user } = await requireControlRoomUser({ allowPasswordChange: true })

  const [
    draftProps,
    draftDevs,
    draftPosts,
    draftTeam,
    unreadContacts,
    openIntents,
    newMeetingRequests,
  ] = await Promise.all([
    payload.count({
      collection: 'properties',
      where: { published: { equals: false } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'developments',
      where: { published: { equals: false } },
      overrideAccess: true,
    }),
    payload
      .count({
        collection: 'posts',
        where: { published: { equals: false } },
        overrideAccess: true,
      })
      .catch(() => ({ totalDocs: 0 })),
    payload.count({
      collection: 'team-members',
      where: { published: { equals: false } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'inquiries',
      where: { and: [{ type: { equals: 'inquiry' } }, { status: { equals: 'new' } }] },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'intents',
      where: { status: { in: ['new', 'in_conversation'] } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'inquiries',
      where: { and: [{ type: { equals: 'meeting' } }, { status: { equals: 'new' } }] },
      overrideAccess: true,
    }),
  ])

  const counts = {
    drafts:
      draftProps.totalDocs + draftDevs.totalDocs + draftPosts.totalDocs + draftTeam.totalDocs,
    unreadContacts: unreadContacts.totalDocs,
    openInquiries: openIntents.totalDocs + newMeetingRequests.totalDocs,
  }

  return (
    <ControlRoomShell
      userName={String((user as any).name || user.email || 'Admin')}
      counts={counts}
    >
      {children}
    </ControlRoomShell>
  )
}
