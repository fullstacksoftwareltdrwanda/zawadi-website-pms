'use client'

import React, { useState } from 'react'

export interface ReportOwnerOption {
  id: string | number
  name: string
  email?: string
  phone?: string
}

export default function AdminReportsClient({ owners }: { owners: ReportOwnerOption[] }) {
  const now = new Date()
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    .toISOString()
    .slice(0, 10)
  const monthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0))
    .toISOString()
    .slice(0, 10)

  const [ownerId, setOwnerId] = useState(owners[0]?.id ? String(owners[0].id) : '')
  const [from, setFrom] = useState(monthStart)
  const [to, setTo] = useState(monthEnd)
  const [sending, setSending] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const selectedOwner = owners.find((o) => String(o.id) === ownerId)
  const downloadUrl = ownerId
    ? `/api/admin/owner-report?owner=${encodeURIComponent(ownerId)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
    : '#'

  const handleEmailReport = async () => {
    if (!ownerId) return
    setSending(true)
    setStatusMsg('')
    try {
      const res = await fetch('/api/admin/owner-report', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownerId, from, to }),
      })
      const json = await res.json()
      if (res.ok) {
        setStatusMsg(`Report emailed to ${json.sentTo}.`)
      } else {
        setStatusMsg(json.error || 'Could not email report.')
      }
    } catch {
      setStatusMsg('Error sending report.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Owner Reports</h1>
          <p className="zawa-admin-subtitle">Download or email monthly PDF statements</p>
        </div>
      </div>

      {owners.length === 0 ? (
        <div className="zawa-panel">
          <div className="zawa-empty">
            <div className="zawa-empty__title">No property owners yet</div>
            <p className="zawa-empty__text">Add an owner first to generate PDF reports.</p>
          </div>
        </div>
      ) : (
        <div className="zawa-panel" style={{ padding: '24px', maxWidth: '640px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label
                htmlFor="report-owner"
                style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52626D', marginBottom: '6px' }}
              >
                Property owner
              </label>
              <select
                id="report-owner"
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                style={{
                  width: '100%',
                  minHeight: '40px',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: '1px solid #DCE3E7',
                  fontSize: '14px',
                  color: '#13212A',
                  backgroundColor: '#FFFFFF',
                }}
              >
                {owners.map((owner) => (
                  <option key={String(owner.id)} value={String(owner.id)}>
                    {owner.name} {owner.phone ? `(${owner.phone})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label
                  htmlFor="report-from"
                  style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52626D', marginBottom: '6px' }}
                >
                  From date
                </label>
                <input
                  id="report-from"
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  style={{
                    width: '100%',
                    minHeight: '40px',
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: '1px solid #DCE3E7',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label
                  htmlFor="report-to"
                  style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52626D', marginBottom: '6px' }}
                >
                  To date
                </label>
                <input
                  id="report-to"
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  style={{
                    width: '100%',
                    minHeight: '40px',
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: '1px solid #DCE3E7',
                    fontSize: '14px',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', paddingTop: '4px' }}>
              <a
                href={downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="zawa-admin-primary-btn"
              >
                Download PDF report
              </a>
              {selectedOwner?.email && (
                <button
                  type="button"
                  disabled={sending}
                  onClick={handleEmailReport}
                  style={{
                    minHeight: '38px',
                    padding: '0 16px',
                    borderRadius: '8px',
                    border: '1px solid #DCE3E7',
                    backgroundColor: '#FFFFFF',
                    color: '#0F3B4C',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: sending ? 'wait' : 'pointer',
                  }}
                >
                  {sending ? 'Sending...' : `Email to ${selectedOwner.email}`}
                </button>
              )}
            </div>

            {statusMsg && (
              <div role="status" className="zawa-admin-toast">
                {statusMsg}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
