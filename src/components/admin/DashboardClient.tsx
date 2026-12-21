'use client'

import React, { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'

export interface ActionQueueItem {
  id: string
  source: 'whatsapp' | 'inquiry' | 'meeting' | 'alert'
  notificationId?: string | number
  kindLabel: string
  title: string
  status: string
  statusTone: 'info' | 'warning' | 'danger' | 'neutral' | 'success'
  createdAt: string
  href: string
}

export interface PortfolioAttentionItem {
  id: string
  reference: string
  title: string
  issueLabel: string
  statusTone: 'info' | 'warning' | 'danger' | 'neutral' | 'success'
  href: string
}

export interface DashboardSummaryData {
  visitorsToday: number
  visitorsLast7Days: number
  openIntents: number
  newInquiries: number
  unreadNotifications?: number
  missingInfoCount?: number
  confirmedSubscribers: number
  pendingSubscribers: number
  propertyCounts: {
    available: number
    reserved: number
    under_construction: number
    occupied: number
    sold: number
  }
  leasesEndingSoon: number
  openMaintenanceCount: number
  urgentMaintenance: Array<{
    id: string | number
    title: string
    priority: string
    status: string
    property?: string
  }>
  notifications: Array<{
    id: string | number
    kind: string
    message: string
    link?: string
    createdAt: string
  }>
  actionQueue?: ActionQueueItem[]
  portfolioAttention?: PortfolioAttentionItem[]
}

function CountUpNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    if (value <= 0 || typeof window === 'undefined') {
      setDisplay(value)
      return
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setDisplay(value)
      return
    }

    let rafId = 0
    const duration = 380
    const start = performance.now()
    const from = 0

    const tick = (now: number) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(from + (value - from) * eased))
      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [value])

  return <>{display.toLocaleString()}</>
}

export default function DashboardClient({
  initialData,
  ownerName = 'Michelle',
}: {
  initialData: DashboardSummaryData
  ownerName?: string
}) {
  const [data, setData] = useState<DashboardSummaryData>(initialData)
  const [statusNotice, setStatusNotice] = useState<string>('')
  const [busyId, setBusyId] = useState<string | number | null>(null)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/dashboard-summary', { credentials: 'include' })
      if (res.ok) {
        const json = await res.json()
        setData(json)
      }
    } catch {
      // Quiet retry on next interval
    }
  }, [])

  useEffect(() => {
    const id = setInterval(refresh, 60_000)
    return () => clearInterval(id)
  }, [refresh])

  const markAlertRead = async (notificationId: string | number) => {
    setBusyId(notificationId)
    try {
      const res = await fetch(`/api/admin/notifications/${notificationId}/read`, {
        method: 'POST',
        credentials: 'include',
      })
      if (res.ok) {
        setData((prev) => ({
          ...prev,
          unreadNotifications: Math.max(0, (prev.unreadNotifications || 0) - 1),
          notifications: prev.notifications.filter((n) => n.id !== notificationId),
          actionQueue: (prev.actionQueue || []).filter(
            (q) => q.notificationId !== notificationId
          ),
        }))
        setStatusNotice('Message marked as read.')
        setTimeout(() => setStatusNotice(''), 3000)
      }
    } finally {
      setBusyId(null)
    }
  }

  const queue = data.actionQueue || []
  const attention = data.portfolioAttention || []
  const missingCount = data.missingInfoCount || 0

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Overview</h1>
          <p className="zawa-admin-subtitle">Welcome back, {ownerName}</p>
        </div>
        {statusNotice && (
          <div role="status" className="zawa-admin-toast">
            {statusNotice}
          </div>
        )}
      </div>

      {/* 4 Stat Cards */}
      <div className="zawa-kpi-grid">
        <Link href="/zawa/admin/collections/intents" className="zawa-stat-card">
          <div className="zawa-stat-card__label">New WhatsApp requests</div>
          <div className="zawa-stat-card__value tabular-nums">
            <CountUpNumber value={data.openIntents} />
          </div>
          <div className="zawa-stat-card__meta">Open follow-ups</div>
        </Link>

        <Link href="/zawa/admin/collections/inquiries" className="zawa-stat-card">
          <div className="zawa-stat-card__label">New inquiries</div>
          <div className="zawa-stat-card__value tabular-nums">
            <CountUpNumber value={data.newInquiries} />
          </div>
          <div className="zawa-stat-card__meta">Awaiting reply</div>
        </Link>

        <Link href="/zawa/admin/collections/properties" className="zawa-stat-card">
          <div className="zawa-stat-card__label">Missing photo or price</div>
          <div className="zawa-stat-card__value tabular-nums">
            <CountUpNumber value={missingCount} />
          </div>
          <div className="zawa-stat-card__meta">Active listings needing details</div>
        </Link>

        <Link
          href="/zawa/admin/collections/properties?where[status][equals]=reserved"
          className="zawa-stat-card"
        >
          <div className="zawa-stat-card__label">Reserved properties</div>
          <div className="zawa-stat-card__value tabular-nums">
            <CountUpNumber value={data.propertyCounts.reserved} />
          </div>
          <div className="zawa-stat-card__meta">
            {data.propertyCounts.available} currently available
          </div>
        </Link>
      </div>

      {/* Two Working Side-by-Side Tables */}
      <div className="zawa-tables-grid">
        <section className="zawa-panel" aria-label="Requests and unread messages">
          <div className="zawa-panel__head">
            <h2 className="zawa-panel__title">Requests and unread messages</h2>
            <div className="zawa-panel__links">
              <Link href="/zawa/admin/collections/intents" className="zawa-panel__link">
                WhatsApp
              </Link>
              <Link href="/zawa/admin/collections/inquiries" className="zawa-panel__link">
                Inquiries
              </Link>
            </div>
          </div>

          {queue.length === 0 ? (
            <div className="zawa-empty">
              <div className="zawa-empty__title">No pending requests</div>
              <p className="zawa-empty__text">
                New WhatsApp requests, inquiries, and alerts will show up here.
              </p>
            </div>
          ) : (
            <div className="zawa-tbl-wrap">
              <table className="zawa-tbl">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Details</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <span className={`zawa-pill zawa-pill--${item.statusTone}`}>
                          {item.kindLabel === 'Unread message' ? 'Alert' : item.kindLabel}
                        </span>
                      </td>
                      <td>
                        <div className="zawa-tbl__main" style={{ maxWidth: '155px' }}>
                          {item.title}
                        </div>
                        <div className="zawa-tbl__date tabular-nums">
                          {new Date(item.createdAt).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                          })}
                        </div>
                      </td>
                      <td>
                        <div className="zawa-tbl__actions">
                          {item.notificationId && (
                            <button
                              type="button"
                              disabled={busyId === item.notificationId}
                              onClick={() => markAlertRead(item.notificationId!)}
                              className="zawa-tbl__btn"
                            >
                              Read
                            </button>
                          )}
                          <Link href={item.href} className="zawa-tbl__link">
                            Open
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="zawa-panel" aria-label="Properties needing attention">
          <div className="zawa-panel__head">
            <h2 className="zawa-panel__title">Properties needing attention</h2>
            <Link href="/zawa/admin/collections/properties" className="zawa-panel__link">
              All properties
            </Link>
          </div>

          {attention.length === 0 ? (
            <div className="zawa-empty">
              <div className="zawa-empty__title">Portfolio looks complete</div>
              <p className="zawa-empty__text">
                Every active listing has photos and pricing, with no urgent repairs or reserved holds pending review.
              </p>
            </div>
          ) : (
            <div className="zawa-tbl-wrap">
              <table className="zawa-tbl">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {attention.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <div className="zawa-tbl__main">{row.title}</div>
                        <div className="zawa-tbl__sub">{row.reference}</div>
                      </td>
                      <td>
                        <span className={`zawa-pill zawa-pill--${row.statusTone}`}>
                          {row.issueLabel}
                        </span>
                      </td>
                      <td>
                        <Link href={row.href} className="zawa-tbl__link">
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
