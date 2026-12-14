import type { Payload } from 'payload'
import { getKigaliDate } from '@/lib/visits'
import type { DashboardSummaryData } from '@/components/admin/DashboardClient'

export async function fetchDashboardSummaryData(payload: Payload): Promise<DashboardSummaryData> {
  const todayStr = getKigaliDate()
  const todayStart = `${todayStr}T00:00:00.000+02:00`
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400_000).toISOString()
  const sixtyDaysAhead = new Date(Date.now() + 60 * 86400_000).toISOString()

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
    payload.count({
      collection: 'leases',
      where: {
        and: [
          { status: { equals: 'active' } },
          { endDate: { less_than_equal: sixtyDaysAhead } },
          { endDate: { greater_than_equal: new Date().toISOString() } },
        ],
      },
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
  ])

  const visitorsToday = new Set(visitsTodayRes.docs.map((v: any) => v.visitorHash)).size
  const visitorsLast7Days = new Set(visits7dRes.docs.map((v: any) => v.visitorHash)).size
  const urgentMaintenance = openMaintenanceRes.docs.filter((m: any) => m.priority === 'urgent')

  return {
    visitorsToday,
    visitorsLast7Days,
    openIntents: openIntentsRes.totalDocs,
    newInquiries: newInquiriesRes.totalDocs,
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
  }
}
