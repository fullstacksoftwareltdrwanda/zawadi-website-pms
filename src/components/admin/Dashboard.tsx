import React from 'react'
import type { Payload } from 'payload'
import { fetchDashboardSummaryData } from '@/lib/dashboard'
import DashboardClient, { type DashboardSummaryData } from './DashboardClient'

export default async function Dashboard(props: {
  payload?: Payload
  user?: any
  req?: { payload?: Payload; user?: any }
}) {
  const user = props.user || props.req?.user
  const payload = props.payload || props.req?.payload

  if (!user) {
    return null
  }

  if (user.mustChangePassword) {
    return (
      <div style={{ maxWidth: '560px', margin: '48px auto', padding: '0 24px' }}>
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #A63A2B',
            borderRadius: '12px',
            padding: '28px',
          }}
        >
          <h1 style={{ margin: '0 0 12px 0', color: '#0F3B4C', fontSize: '20px' }}>
            Password change required
          </h1>
          <p style={{ margin: '0 0 16px 0', color: '#13212A', lineHeight: 1.6, fontSize: '14px' }}>
            Access to the control room is restricted until you replace the temporary password with
            a new password of at least 8 characters.
          </p>
          <a
            href="/zawa/admin/account"
            className="zawa-admin-primary-btn"
          >
            Go to profile and set password
          </a>
        </div>
      </div>
    )
  }

  let initialData: DashboardSummaryData = {
    visitorsToday: 0,
    visitorsLast7Days: 0,
    openIntents: 0,
    newInquiries: 0,
    unreadNotifications: 0,
    missingInfoCount: 0,
    confirmedSubscribers: 0,
    pendingSubscribers: 0,
    propertyCounts: { available: 0, reserved: 0, under_construction: 0, occupied: 0, sold: 0 },
    leasesEndingSoon: 0,
    openMaintenanceCount: 0,
    urgentMaintenance: [],
    notifications: [],
    actionQueue: [],
    portfolioAttention: [],
  }

  if (payload) {
    initialData = await fetchDashboardSummaryData(payload)
  }

  return <DashboardClient initialData={initialData} ownerName={user.name || 'Michelle'} />
}
