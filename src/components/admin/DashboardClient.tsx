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

const quickCardStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E3E7E4',
  borderRadius: '14px',
  padding: '16px 18px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: '10px',
  color: '#1E2A32',
}

const pillLinkStyle: React.CSSProperties = {
  display: 'inline-block',
  backgroundColor: '#F6F7F5',
  color: '#0F3B4C',
  border: '1px solid #D5DBD7',
  borderRadius: '9999px',
  padding: '4px 10px',
  fontSize: '12px',
  fontWeight: 600,
  textDecoration: 'none',
}

export default function DashboardClient({
  initialData,
  ownerName,
}: {
  initialData: DashboardSummaryData
  ownerName: string
}) {
  const [data, setData] = useState<DashboardSummaryData>(initialData)
  const [showGuide, setShowGuide] = useState(false)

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
      {/* Welcome & Top Actions */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '22px',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '26px', color: '#0F3B4C' }}>
            Welcome, {ownerName}
          </h1>
          <p style={{ margin: '6px 0 0 0', color: '#5F6B73', fontSize: '14px' }}>
            Manage your listings, website pages, client requests, and rental records from one place.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <a
            href="/zawa/admin/collections/properties/create"
            style={{
              backgroundColor: '#0F3B4C',
              color: '#FFFFFF',
              padding: '10px 18px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            + Add a New Property
          </a>
          <a
            href="/zawa/admin/collections/media/create"
            style={{
              backgroundColor: '#FFFFFF',
              color: '#0F3B4C',
              border: '1px solid #D5DBD7',
              padding: '10px 16px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            Upload Photos
          </a>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              backgroundColor: '#FFFFFF',
              color: '#0F3B4C',
              border: '1px solid #0F3B4C',
              padding: '10px 16px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            View Live Website
          </a>
        </div>
      </div>

      {/* Quick Actions Grid for Non-Technical Daily Use */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E3E7E4',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '24px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '14px',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '17px', color: '#0F3B4C' }}>
              What would you like to do?
            </h2>
            <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: '#5F6B73' }}>
              Pick any shortcut below instead of searching through the side menu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            style={{
              backgroundColor: '#F6F7F5',
              color: '#0F3B4C',
              border: '1px solid #D5DBD7',
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {showGuide ? 'Hide 4-step property guide' : 'How to add a property (4 easy steps)'}
          </button>
        </div>

        {showGuide && (
          <div
            style={{
              backgroundColor: '#F6F7F5',
              border: '1px solid #E3E7E4',
              borderRadius: '12px',
              padding: '14px 16px',
              marginBottom: '16px',
              fontSize: '13px',
              color: '#1E2A32',
              lineHeight: 1.6,
            }}
          >
            <strong style={{ color: '#0F3B4C', display: 'block', marginBottom: '6px' }}>
              Adding a new property takes less than 2 minutes:
            </strong>
            <div>
              1. <strong>Essentials &amp; Price:</strong> Enter the English Title, choose For Sale or
              For Rent, pick Property Type, enter the Price, and write a short Description. (Leave
              French blank if you only have English right now.)
            </div>
            <div>
              2. <strong>Photos &amp; Video:</strong> Add your house photos. The first photo becomes
              the cover image, and the ZAWADI HOMES watermark is applied automatically.
            </div>
            <div>
              3. <strong>Location &amp; Features:</strong> Pick the District and Sector, add bedrooms
              / bathrooms (or plot size for land), and tick any amenities.
            </div>
            <div>
              4. <strong>Publish:</strong> In the right sidebar, check{' '}
              <strong>Show on Website (Published)</strong> and click <strong>Save</strong>.
            </div>
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '12px',
          }}
        >
          <div style={quickCardStyle}>
            <div>
              <div style={{ fontWeight: 600, color: '#0F3B4C', fontSize: '15px' }}>
                Add or Edit Properties
              </div>
              <div style={{ fontSize: '12px', color: '#5F6B73', marginTop: '4px', lineHeight: 1.45 }}>
                Post new houses, apartments, or land, update prices, or mark listings Reserved/Sold.
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <a href="/zawa/admin/collections/properties/create" style={pillLinkStyle}>
                + New Property
              </a>
              <a href="/zawa/admin/collections/properties" style={pillLinkStyle}>
                All Properties
              </a>
              <a href="/zawa/admin/collections/developments" style={pillLinkStyle}>
                Developments
              </a>
            </div>
          </div>

          <div style={quickCardStyle}>
            <div>
              <div style={{ fontWeight: 600, color: '#0F3B4C', fontSize: '15px' }}>
                Website Pages &amp; Photos
              </div>
              <div style={{ fontSize: '12px', color: '#5F6B73', marginTop: '4px', lineHeight: 1.45 }}>
                Edit Home, About, Contact, Fees, or upload images for pages and listings.
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <a href="/zawa/admin/collections/pages" style={pillLinkStyle}>
                Website Pages
              </a>
              <a href="/zawa/admin/collections/media" style={pillLinkStyle}>
                Photos &amp; Images
              </a>
              <a href="/zawa/admin/globals/navigation" style={pillLinkStyle}>
                Menus &amp; Footer
              </a>
            </div>
          </div>

          <div style={quickCardStyle}>
            <div>
              <div style={{ fontWeight: 600, color: '#0F3B4C', fontSize: '15px' }}>
                Services, Team &amp; Reviews
              </div>
              <div style={{ fontSize: '12px', color: '#5F6B73', marginTop: '4px', lineHeight: 1.45 }}>
                Update company services, team member bios and portraits, or client testimonials.
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <a href="/zawa/admin/collections/services" style={pillLinkStyle}>
                Services
              </a>
              <a href="/zawa/admin/collections/team-members" style={pillLinkStyle}>
                Team Members
              </a>
              <a href="/zawa/admin/collections/testimonials" style={pillLinkStyle}>
                Testimonials
              </a>
            </div>
          </div>

          <div style={quickCardStyle}>
            <div>
              <div style={{ fontWeight: 600, color: '#0F3B4C', fontSize: '15px' }}>
                Settings &amp; Client Requests
              </div>
              <div style={{ fontSize: '12px', color: '#5F6B73', marginTop: '4px', lineHeight: 1.45 }}>
                Update WhatsApp/phone, USD rate, follow up on leads, or send owner PDF reports.
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <a href="/zawa/admin/globals/settings" style={pillLinkStyle}>
                Phone &amp; USD Rate
              </a>
              <a href="/zawa/admin/collections/intents" style={pillLinkStyle}>
                WhatsApp Requests
              </a>
              <a href="/zawa/admin/collections/owners" style={pillLinkStyle}>
                Owners &amp; Reports
              </a>
            </div>
          </div>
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
            Urgent repairs needing attention ({data.urgentMaintenance.length})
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
                Open Repair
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
          <span style={{ fontSize: '12px', color: '#5E8C8A' }}>Real human visits</span>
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
            NEW MESSAGES &amp; MEETINGS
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
          <span style={{ fontSize: '12px', color: '#5E8C8A' }}>Email newsletter list</span>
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
            OPEN REPAIRS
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
            You are all caught up — no unread alerts right now.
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
