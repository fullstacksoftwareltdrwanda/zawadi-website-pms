'use client'

import React, { useEffect, useState } from 'react'

export interface DashboardSummaryData {
  visitorsToday: number
  visitorsLast7Days: number
  openIntents: number
  newInquiries: number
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
}

const cardStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E3E7E4',
  borderRadius: '14px',
  padding: '18px 20px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: '8px',
  textDecoration: 'none',
  color: '#1E2A32',
}

export default function DashboardClient({
  initialData,
  ownerName,
}: {
  initialData: DashboardSummaryData
  ownerName: string
}) {
  const [data, setData] = useState<DashboardSummaryData>(initialData)

  const refreshSummary = async () => {
    try {
      const res = await fetch('/api/admin/dashboard-summary', { credentials: 'include' })
      if (res.ok) {
        const next = await res.json()
        setData(next)
      }
    } catch {}
  }

  // Refresh every 60 seconds while open (Section 11.2)
  useEffect(() => {
    const interval = setInterval(refreshSummary, 60_000)
    return () => clearInterval(interval)
  }, [])

  const markAsRead = async (id: string | number) => {
    await fetch(`/api/admin/notifications/${id}/read`, {
      method: 'POST',
      credentials: 'include',
    })
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => String(n.id) !== String(id)),
    }))
  }

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1240px', margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '26px', color: '#0F3B4C' }}>
            ZAWADI HOMES Control Room
          </h1>
          <p style={{ margin: '4px 0 0 0', color: '#5F6B73', fontSize: '14px' }}>
            Welcome back, {ownerName}. Overview updates automatically every 60 seconds.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <a
            href="/zawa/admin/collections/properties/create"
            style={{
              backgroundColor: '#0F3B4C',
              color: '#FFFFFF',
              padding: '9px 16px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            Add property
          </a>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              backgroundColor: '#FFFFFF',
              color: '#0F3B4C',
              border: '1px solid #0F3B4C',
              padding: '9px 16px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            View live site
          </a>
        </div>
      </div>

      {/* Urgent Maintenance Alert Banner if any */}
      {data.urgentMaintenance.length > 0 && (
        <div
          style={{
            backgroundColor: '#FDF3F1',
            border: '1px solid #B5523B',
            borderRadius: '14px',
            padding: '16px 20px',
            marginBottom: '20px',
          }}
        >
          <div style={{ fontWeight: 700, color: '#B5523B', marginBottom: '8px', fontSize: '14px' }}>
            Urgent maintenance attention ({data.urgentMaintenance.length})
          </div>
          {data.urgentMaintenance.map((m) => (
            <div
              key={String(m.id)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '4px 0',
                fontSize: '13px',
              }}
            >
              <span>
                <strong>URGENT:</strong> {m.title} ({m.property || 'Property'})
              </span>
              <a
                href={`/zawa/admin/collections/maintenance/${m.id}`}
                style={{ color: '#0F3B4C', fontWeight: 600 }}
              >
                Open
              </a>
            </div>
          ))}
        </div>
      )}

      {/* Summary KPI Widgets (Section 11.2) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
          marginBottom: '28px',
        }}
      >
        <a href="/zawa/admin/collections/visits" style={cardStyle}>
          <span style={{ fontSize: '12px', color: '#5F6B73', fontWeight: 600 }}>
            VISITORS TODAY / 7 DAYS
          </span>
          <strong style={{ fontSize: '26px', color: '#0F3B4C' }}>
            {data.visitorsToday} / {data.visitorsLast7Days}
          </strong>
          <span style={{ fontSize: '12px', color: '#5E8C8A' }}>Unique non-bot visits</span>
        </a>

        <a href="/zawa/admin/collections/intents" style={cardStyle}>
          <span style={{ fontSize: '12px', color: '#5F6B73', fontWeight: 600 }}>
            OPEN WHATSAPP REQUESTS
          </span>
          <strong style={{ fontSize: '26px', color: '#0F3B4C' }}>{data.openIntents}</strong>
          <span style={{ fontSize: '12px', color: '#5E8C8A' }}>Visit and booking taps</span>
        </a>

        <a href="/zawa/admin/collections/inquiries" style={cardStyle}>
          <span style={{ fontSize: '12px', color: '#5F6B73', fontWeight: 600 }}>
            NEW INQUIRIES &amp; MEETINGS
          </span>
          <strong style={{ fontSize: '26px', color: '#0F3B4C' }}>{data.newInquiries}</strong>
          <span style={{ fontSize: '12px', color: '#5E8C8A' }}>Awaiting reply</span>
        </a>

        <a href="/zawa/admin/collections/subscribers" style={cardStyle}>
          <span style={{ fontSize: '12px', color: '#5F6B73', fontWeight: 600 }}>
            SUBSCRIBERS (CONFIRMED / PENDING)
          </span>
          <strong style={{ fontSize: '26px', color: '#0F3B4C' }}>
            {data.confirmedSubscribers} / {data.pendingSubscribers}
          </strong>
          <span style={{ fontSize: '12px', color: '#5E8C8A' }}>Double opt-in list</span>
        </a>

        <a href="/zawa/admin/collections/leases" style={cardStyle}>
          <span style={{ fontSize: '12px', color: '#5F6B73', fontWeight: 600 }}>
            LEASES ENDING IN 60 DAYS
          </span>
          <strong style={{ fontSize: '26px', color: '#0F3B4C' }}>{data.leasesEndingSoon}</strong>
          <span style={{ fontSize: '12px', color: '#5E8C8A' }}>Active leases nearing renewal</span>
        </a>

        <a href="/zawa/admin/collections/maintenance" style={cardStyle}>
          <span style={{ fontSize: '12px', color: '#5F6B73', fontWeight: 600 }}>
            OPEN MAINTENANCE REQUESTS
          </span>
          <strong style={{ fontSize: '26px', color: '#0F3B4C' }}>
            {data.openMaintenanceCount}
          </strong>
          <span style={{ fontSize: '12px', color: '#5E8C8A' }}>Open or in progress</span>
        </a>
      </div>

      {/* Properties by Status */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E3E7E4',
          borderRadius: '14px',
          padding: '20px',
          marginBottom: '28px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '16px', color: '#0F3B4C' }}>Properties by status</h2>
          <a
            href="/zawa/admin/collections/properties"
            style={{ fontSize: '13px', color: '#0F3B4C', fontWeight: 500 }}
          >
            Manage all properties
          </a>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {[
            { label: 'Available', count: data.propertyCounts.available, dot: '#2E7D5B' },
            { label: 'Reserved', count: data.propertyCounts.reserved, dot: '#C98A2B' },
            {
              label: 'Under construction',
              count: data.propertyCounts.under_construction,
              dot: '#3D6A99',
            },
            { label: 'Occupied', count: data.propertyCounts.occupied, dot: '#8A949C' },
            { label: 'Sold', count: data.propertyCounts.sold, dot: '#B5523B' },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#F6F7F5',
                border: '1px solid #E3E7E4',
                borderRadius: '9999px',
                padding: '6px 14px',
                fontSize: '13px',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '9999px',
                  backgroundColor: item.dot,
                }}
              />
              <span>
                {item.label}: <strong>{item.count}</strong>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Needs your attention */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E3E7E4',
          borderRadius: '14px',
          padding: '20px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '16px', color: '#0F3B4C' }}>
            Needs your attention ({data.notifications.length})
          </h2>
          <a
            href="/zawa/admin/collections/notifications"
            style={{ fontSize: '13px', color: '#0F3B4C', fontWeight: 500 }}
          >
            All notifications
          </a>
        </div>
        {data.notifications.length === 0 ? (
          <p style={{ margin: 0, fontSize: '14px', color: '#5F6B73' }}>
            All unread notifications have been reviewed.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {data.notifications.map((n) => (
              <div
                key={String(n.id)}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  backgroundColor: '#F6F7F5',
                  borderRadius: '10px',
                }}
              >
                <div>
                  <div style={{ fontSize: '14px', color: '#1E2A32', fontWeight: 500 }}>
                    {n.message}
                  </div>
                  <div style={{ fontSize: '12px', color: '#5F6B73', marginTop: '2px' }}>
                    {n.kind.toUpperCase()} · {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {n.link && (
                    <a
                      href={n.link}
                      style={{
                        backgroundColor: '#0F3B4C',
                        color: '#FFFFFF',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        textDecoration: 'none',
                      }}
                    >
                      Open
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => markAsRead(n.id)}
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: '#1E2A32',
                      border: '1px solid #E3E7E4',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    Mark as read
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
