import type { Payload } from 'payload'
import { getKigaliDate } from '@/lib/visits'
import type { DashboardSummaryData } from '@/components/admin/DashboardClient'

export async function fetchDashboardSummaryData(payload: Payload): Promise<DashboardSummaryData> {
  const todayStr = getKigaliDate()
  const todayStart = `${todayStr}T00:00:00.000+02:00`
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400_000).toISOString()
  const sixtyDaysAhead = new Date(Date.now() + 60 * 86400_000).toISOString()
  const nowIso = new Date().toISOString()

  const [
    visitsTodayRes,
    visits7dRes,
    openIntentsRes,
    newInquiriesRes,
    confirmedSubscribersRes,
    pendingSubscribersRes,
    availableCount,
    reservedCount,
    underConstructionCount,
    occupiedCount,
    soldCount,
    leasesEndingRes,
    openMaintenanceRes,
    unreadNotificationsRes,
    allPropertiesRes,
  ] = await Promise.all([
    payload.find({
      collection: 'visits',
      where: { and: [{ isBot: { equals: false } }, { createdAt: { greater_than_equal: todayStart } }] },
      limit: 5000,
      depth: 0,
      select: { visitorHash: true },
      overrideAccess: true,
    }),
    payload.find({
      collection: 'visits',
      where: { and: [{ isBot: { equals: false } }, { createdAt: { greater_than_equal: sevenDaysAgo } }] },
      limit: 10000,
      depth: 0,
      select: { visitorHash: true },
      overrideAccess: true,
    }),
    payload.find({
      collection: 'intents',
      where: { status: { in: ['new', 'in_conversation'] } },
      sort: '-createdAt',
      limit: 20,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'inquiries',
      where: { status: { equals: 'new' } },
      sort: '-createdAt',
      limit: 20,
      depth: 0,
      overrideAccess: true,
    }),
    payload.count({
      collection: 'subscribers',
      where: { status: { equals: 'confirmed' } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'subscribers',
      where: { status: { equals: 'pending' } },
      overrideAccess: true,
    }),
    payload.count({ collection: 'properties', where: { status: { equals: 'available' } }, overrideAccess: true }),
    payload.count({ collection: 'properties', where: { status: { equals: 'reserved' } }, overrideAccess: true }),
    payload.count({ collection: 'properties', where: { status: { equals: 'under_construction' } }, overrideAccess: true }),
    payload.count({ collection: 'properties', where: { status: { equals: 'occupied' } }, overrideAccess: true }),
    payload.count({ collection: 'properties', where: { status: { equals: 'sold' } }, overrideAccess: true }),
    payload.find({
      collection: 'leases',
      where: {
        and: [
          { status: { equals: 'active' } },
          { endDate: { less_than_equal: sixtyDaysAhead } },
          { endDate: { greater_than_equal: nowIso } },
        ],
      },
      sort: 'endDate',
      limit: 10,
      depth: 1,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'maintenance',
      where: { status: { in: ['open', 'in_progress'] } },
      sort: '-priority,-openedAt',
      limit: 10,
      depth: 1,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'notifications',
      where: { read: { equals: false } },
      sort: '-createdAt',
      limit: 20,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'properties',
      locale: 'en',
      sort: '-updatedAt',
      limit: 200,
      depth: 0,
      select: {
        reference: true,
        title: true,
        price: true,
        status: true,
        gallery: true,
      },
      overrideAccess: true,
    }),
  ])

  const visitorsToday = new Set(visitsTodayRes.docs.map((v: any) => v.visitorHash)).size
  const visitorsLast7Days = new Set(visits7dRes.docs.map((v: any) => v.visitorHash)).size
  const urgentMaintenance = openMaintenanceRes.docs.filter((m: any) => m.priority === 'urgent')

  const missingInfoProps = allPropertiesRes.docs.filter((p: any) => {
    const noPhotos = !Array.isArray(p.gallery) || p.gallery.length === 0
    const noPrice = typeof p.price !== 'number' || p.price <= 0
    return p.status !== 'inactive' && (noPhotos || noPrice)
  })

  const reservedProps = allPropertiesRes.docs.filter((p: any) => p.status === 'reserved')

  const actionQueue = [
    ...openIntentsRes.docs.map((i: any) => ({
      id: `intent-${i.id}`,
      source: 'whatsapp' as const,
      kindLabel: i.type === 'booking' ? 'WhatsApp booking' : 'WhatsApp visit',
      title: `${i.referenceSnapshot || 'Property'} — ${i.titleSnapshot || 'Request'}`,
      status: i.status === 'in_conversation' ? 'In chat' : 'New',
      statusTone: (i.status === 'in_conversation' ? 'info' : 'warning') as 'info' | 'warning',
      createdAt: i.createdAt,
      href: `/zawa/admin/collections/intents/${i.id}`,
    })),
    ...newInquiriesRes.docs.map((inq: any) => ({
      id: `inquiry-${inq.id}`,
      source: (inq.type === 'meeting' ? 'meeting' : 'inquiry') as 'meeting' | 'inquiry',
      kindLabel: inq.type === 'meeting' ? 'Meeting request' : 'Inquiry',
      title: `${inq.name || 'Visitor'}${inq.phone ? ` · ${inq.phone}` : inq.email ? ` · ${inq.email}` : ''}`,
      status: 'New',
      statusTone: 'warning' as const,
      createdAt: inq.createdAt,
      href: `/zawa/admin/collections/inquiries/${inq.id}`,
    })),
    ...unreadNotificationsRes.docs.map((n: any) => ({
      id: `notif-${n.id}`,
      source: 'alert' as const,
      notificationId: n.id,
      kindLabel: 'Unread message',
      title: n.message,
      status: 'Unread',
      statusTone: 'info' as const,
      createdAt: n.createdAt,
      href: n.link || '/zawa/admin/collections/notifications',
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 12)

  const attentionMap = new Map<string, any>()

  for (const p of missingInfoProps) {
    const noPhotos = !Array.isArray(p.gallery) || p.gallery.length === 0
    const noPrice = typeof p.price !== 'number' || p.price <= 0
    const issueLabel =
      noPhotos && noPrice ? 'Missing photo & price' : noPhotos ? 'Missing photo' : 'Missing price'
    attentionMap.set(`prop-${p.id}`, {
      id: `prop-${p.id}`,
      reference: p.reference || `#${p.id}`,
      title: typeof p.title === 'string' ? p.title : p.reference || `Property #${p.id}`,
      issueLabel,
      statusTone: 'danger' as const,
      href: `/zawa/admin/properties/edit?id=${p.id}`,
    })
  }

  for (const p of reservedProps) {
    if (!attentionMap.has(`prop-${p.id}`)) {
      attentionMap.set(`prop-${p.id}`, {
        id: `prop-${p.id}`,
        reference: p.reference || `#${p.id}`,
        title: typeof p.title === 'string' ? p.title : p.reference || `Property #${p.id}`,
        issueLabel: 'Reserved',
        statusTone: 'warning' as const,
        href: `/zawa/admin/properties/edit?id=${p.id}`,
      })
    }
  }

  for (const m of urgentMaintenance) {
    const propLabel =
      typeof m.property === 'object' ? m.property?.reference || 'Property' : String(m.property || '')
    attentionMap.set(`maint-${m.id}`, {
      id: `maint-${m.id}`,
      reference: propLabel || 'Repair',
      title: m.title,
      issueLabel: 'Urgent repair',
      statusTone: 'danger' as const,
      href: `/zawa/admin/collections/maintenance/${m.id}`,
    })
  }

  for (const l of leasesEndingRes.docs) {
    const propLabel =
      typeof l.property === 'object' ? l.property?.reference || 'Lease' : String(l.property || 'Lease')
    attentionMap.set(`lease-${l.id}`, {
      id: `lease-${l.id}`,
      reference: propLabel,
      title: `Ends ${new Date(l.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`,
      issueLabel: 'Lease ending',
      statusTone: 'info' as const,
      href: `/zawa/admin/collections/leases/${l.id}`,
    })
  }

  const portfolioAttention = Array.from(attentionMap.values()).slice(0, 12)

  return {
    visitorsToday,
    visitorsLast7Days,
    openIntents: openIntentsRes.totalDocs,
    newInquiries: newInquiriesRes.totalDocs,
    unreadNotifications: unreadNotificationsRes.totalDocs,
    missingInfoCount: missingInfoProps.length,
    confirmedSubscribers: confirmedSubscribersRes.totalDocs,
    pendingSubscribers: pendingSubscribersRes.totalDocs,
    propertyCounts: {
      available: availableCount.totalDocs,
      reserved: reservedCount.totalDocs,
      under_construction: underConstructionCount.totalDocs,
      occupied: occupiedCount.totalDocs,
      sold: soldCount.totalDocs,
    },
    leasesEndingSoon: leasesEndingRes.totalDocs,
    openMaintenanceCount: openMaintenanceRes.totalDocs,
    urgentMaintenance: urgentMaintenance.map((m: any) => ({
      id: m.id,
      title: m.title,
      priority: m.priority,
      status: m.status,
      property: typeof m.property === 'object' ? m.property?.reference || m.property?.title : m.property,
    })),
    notifications: unreadNotificationsRes.docs.map((n: any) => ({
      id: n.id,
      kind: n.kind,
      message: n.message,
      link: n.link,
      createdAt: n.createdAt,
    })),
    actionQueue,
    portfolioAttention,
  }
}

export async function fetchAdminNavData(payload: Payload) {
  const [
    openIntents,
    newInquiries,
    unreadNotifications,
    draftProps,
    draftDevs,
    draftPosts,
    draftTeam,
    pagesRes,
  ] = await Promise.all([
    payload.count({
      collection: 'intents',
      where: { status: { in: ['new', 'in_conversation'] } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'inquiries',
      where: { status: { equals: 'new' } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'notifications',
      where: { read: { equals: false } },
      overrideAccess: true,
    }),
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
    payload.find({
      collection: 'pages',
      locale: 'en',
      limit: 50,
      depth: 0,
      select: { slug: true },
      overrideAccess: true,
    }),
  ])

  const pageIds: Record<string, string | number> = {}
  for (const doc of pagesRes.docs as any[]) {
    if (doc?.slug) pageIds[doc.slug] = doc.id
  }

  return {
    openIntents: openIntents.totalDocs,
    newInquiries: newInquiries.totalDocs,
    unreadNotifications: unreadNotifications.totalDocs,
    draftCount:
      draftProps.totalDocs +
      draftDevs.totalDocs +
      draftPosts.totalDocs +
      draftTeam.totalDocs,
    pageIds,
  }
}
