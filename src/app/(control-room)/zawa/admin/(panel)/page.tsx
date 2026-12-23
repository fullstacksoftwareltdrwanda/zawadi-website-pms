import React from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  ExternalLink,
  Home,
  Mail,
  MessageSquare,
  Plus,
  User,
  Users,
} from 'lucide-react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import { extractMediaSources } from '@/lib/media-utils'

export const dynamic = 'force-dynamic'

function formatStatusLabel(status: string): { label: string; tone: string } {
  const map: Record<string, { label: string; tone: string }> = {
    available: { label: 'Available', tone: 'success' },
    reserved: { label: 'Reserved', tone: 'warning' },
    under_construction: { label: 'Under Construction', tone: 'info' },
    occupied: { label: 'Occupied', tone: 'neutral' },
    sold: { label: 'Sold', tone: 'danger' },
    inactive: { label: 'Inactive', tone: 'neutral' },
  }
  return map[status] || { label: status, tone: 'neutral' }
}

function formatPrice(price: number, currency: string): string {
  if (!price || price <= 0) return '—'
  return `${currency || 'RWF'} ${Math.round(price).toLocaleString()}`
}

export default async function ControlRoomDashboardPage() {
  const { payload, user } = await requireControlRoomUser()

  const [
    totalPropertiesRes,
    openIntentsRes,
    newInquiriesRes,
    unreadMessagesRes,
    activeSubscribersRes,
    recentPropsRes,
    recentMessagesRes,
  ] = await Promise.all([
    payload.count({ collection: 'properties', overrideAccess: true }),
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
    payload.count({
      collection: 'inquiries',
      where: { and: [{ type: { equals: 'inquiry' } }, { status: { equals: 'new' } }] },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'subscribers',
      where: { status: { not_equals: 'unsubscribed' } },
      overrideAccess: true,
    }),
    payload.find({
      collection: 'properties',
      locale: 'en',
      sort: '-updatedAt',
      limit: 5,
      depth: 1,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'inquiries',
      sort: '-createdAt',
      limit: 5,
      depth: 0,
      overrideAccess: true,
    }),
  ])

  const totalProperties = totalPropertiesRes.totalDocs
  const totalInquiries = openIntentsRes.totalDocs + newInquiriesRes.totalDocs
  const totalUnreadMessages = unreadMessagesRes.totalDocs
  const totalSubscribers = activeSubscribersRes.totalDocs
  const displayName = String((user as any).name || user.email || 'Owner')

  return (
    <div className="zawa-admin-wrap">
      {/* Header matching Elimo Dashboard Overview */}
      <div className="cr-dash-head">
        <div>
          <h1 className="zawa-admin-title">Dashboard Overview</h1>
          <p className="zawa-admin-subtitle">Welcome back, {displayName}</p>
        </div>
        <div className="zawa-admin-head__right">
          <Link href="/zawa/admin/properties/new" className="zawa-admin-primary-btn">
            <Plus size={15} strokeWidth={2} />
            <span>Add property</span>
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className="zawa-btn-outline">
            <ExternalLink size={14} strokeWidth={1.75} />
            <span>View Website</span>
          </a>
        </div>
      </div>

      {/* 4 Clickable Stat Cards matching Elimo */}
      <div className="cr-stat-grid">
        <Link href="/zawa/admin/properties" className="cr-stat-card">
          <div>
            <div className="cr-stat-card__label">Total Properties</div>
            <div className="cr-stat-card__value">{totalProperties}</div>
            <div className="cr-stat-card__meta">View all listings</div>
          </div>
          <Home size={28} strokeWidth={1.6} className="cr-stat-card__icon" aria-hidden="true" />
        </Link>

        <Link href="/zawa/admin/inquiries" className="cr-stat-card cr-stat-card--success">
          <div>
            <div className="cr-stat-card__label">New Inquiries</div>
            <div className="cr-stat-card__value">{totalInquiries}</div>
            <div className="cr-stat-card__meta">
              {totalInquiries > 0 ? 'Requires attention' : 'All caught up'}
            </div>
          </div>
          <MessageSquare
            size={28}
            strokeWidth={1.6}
            className="cr-stat-card__icon"
            aria-hidden="true"
          />
        </Link>

        <Link href="/zawa/admin/contacts" className="cr-stat-card cr-stat-card--info">
          <div>
            <div className="cr-stat-card__label">Unread Messages</div>
            <div className="cr-stat-card__value">{totalUnreadMessages}</div>
            <div className="cr-stat-card__meta">
              {totalUnreadMessages > 0 ? 'New messages' : 'No new messages'}
            </div>
          </div>
          <Mail size={28} strokeWidth={1.6} className="cr-stat-card__icon" aria-hidden="true" />
        </Link>

        <Link href="/zawa/admin/subscribers" className="cr-stat-card cr-stat-card--slate">
          <div>
            <div className="cr-stat-card__label">Active Subscribers</div>
            <div className="cr-stat-card__value">{totalSubscribers}</div>
            <div className="cr-stat-card__meta">Newsletter list</div>
          </div>
          <Users size={28} strokeWidth={1.6} className="cr-stat-card__icon" aria-hidden="true" />
        </Link>
      </div>

      {/* Two Side-by-Side Working Tables matching Elimo */}
      <div className="cr-two-col">
        {/* Recent Properties */}
        <section className="cr-panel">
          <div className="cr-panel__head">
            <h2 className="cr-panel__title">
              <Home size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Recent Properties</span>
            </h2>
            <Link href="/zawa/admin/properties" className="cr-panel__action">
              <span>View All</span>
              <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
          {recentPropsRes.docs.length > 0 ? (
            <div className="zawa-table-wrap">
              <table className="zawa-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPropsRes.docs.map((p: any) => {
                    const coverPhoto = Array.isArray(p.gallery) ? p.gallery[0]?.photo : null
                    const src = extractMediaSources(coverPhoto, p.title || p.reference)
                    const thumbUrl =
                      src?.thumbUrl ||
                      (coverPhoto && typeof coverPhoto === 'object' && coverPhoto.id
                        ? `/api/private-media/${coverPhoto.id}`
                        : '')
                    const badge = formatStatusLabel(p.status || 'available')
                    return (
                      <tr key={String(p.id)}>
                        <td>
                          <div className="zawa-row-flex">
                            {thumbUrl ? (
                              <img src={thumbUrl} alt="" className="zawa-thumb" />
                            ) : (
                              <div className="zawa-thumb zawa-thumb--empty">
                                <Home size={16} aria-hidden="true" />
                              </div>
                            )}
                            <div style={{ minWidth: 0 }}>
                              <Link
                                href={`/zawa/admin/properties/edit?id=${p.id}`}
                                className="zawa-row-title"
                              >
                                {typeof p.title === 'string' && p.title
                                  ? p.title
                                  : p.reference || 'Untitled'}
                              </Link>
                              <div className="zawa-row-meta">
                                {String(p.propertyType || 'house').replace('_', ' ')}
                                {!p.published ? ' · Draft' : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="zawa-price-cell">
                          {formatPrice(Number(p.price) || 0, p.currency || 'RWF')}
                        </td>
                        <td>
                          <span className={`zawa-pill zawa-pill--${badge.tone}`}>
                            {badge.label}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="zawa-table__empty">
              <p style={{ margin: '0 0 12px' }}>No properties added yet.</p>
              <Link href="/zawa/admin/properties/new" className="zawa-admin-primary-btn">
                <Plus size={14} />
                <span>Add Your First Property</span>
              </Link>
            </div>
          )}
        </section>

        {/* Recent Messages */}
        <section className="cr-panel">
          <div className="cr-panel__head">
            <h2 className="cr-panel__title">
              <Mail size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Recent Messages</span>
            </h2>
            <Link href="/zawa/admin/contacts" className="cr-panel__action">
              <span>View All</span>
              <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
          {recentMessagesRes.docs.length > 0 ? (
            <div className="zawa-table-wrap">
              <table className="zawa-table">
                <thead>
                  <tr>
                    <th>Sender</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentMessagesRes.docs.map((c: any) => (
                    <tr key={String(c.id)}>
                      <td>
                        <div className="zawa-row-flex">
                          <div className="zawa-avatar-circle" aria-hidden="true">
                            <User size={15} strokeWidth={1.75} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <Link href="/zawa/admin/contacts" className="zawa-row-title">
                              {c.name || 'Visitor'}
                            </Link>
                            <div className="zawa-row-meta">
                              {c.email || c.phone || c.type || 'Inquiry'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap', color: '#52626D', fontSize: 12.5 }}>
                        {new Date(c.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </td>
                      <td>
                        <span
                          className={`zawa-pill zawa-pill--${c.status === 'new' ? 'danger' : 'neutral'}`}
                        >
                          {c.status === 'new' ? 'New' : 'Read'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="zawa-table__empty">
              <p style={{ margin: '0 0 4px', fontWeight: 600, color: '#13212A' }}>
                No messages yet.
              </p>
              <p className="zawa-muted">Contact messages will appear here.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
