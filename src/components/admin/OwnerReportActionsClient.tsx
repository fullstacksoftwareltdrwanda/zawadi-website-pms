'use client'

import React, { useState } from 'react'

export default function OwnerReportActionsClient({ ownerId }: { ownerId: string }) {
  const now = new Date()
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    .toISOString()
    .slice(0, 10)
  const monthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0))
    .toISOString()
    .slice(0, 10)

  const [from, setFrom] = useState(monthStart)
  const [to, setTo] = useState(monthEnd)
  const [sending, setSending] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const downloadUrl = `/api/admin/owner-report?owner=${encodeURIComponent(ownerId)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`

  const handleEmailReport = async () => {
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
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        backgroundColor: '#F6F7F5',
        border: '1px solid #E3E7E4',
        borderRadius: '10px',
      }}
    >
      <label style={{ fontSize: '12px', color: '#5F6B73' }}>
        From:{' '}
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          style={{
            border: '1px solid #E3E7E4',
            borderRadius: '6px',
            padding: '4px 6px',
            fontSize: '12px',
          }}
        />
      </label>
      <label style={{ fontSize: '12px', color: '#5F6B73' }}>
        To:{' '}
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          style={{
            border: '1px solid #E3E7E4',
            borderRadius: '6px',
            padding: '4px 6px',
            fontSize: '12px',
          }}
        />
      </label>
      <a
        href={downloadUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          backgroundColor: '#FFFFFF',
          color: '#0F3B4C',
          border: '1px solid #0F3B4C',
          borderRadius: '8px',
          padding: '6px 12px',
          fontSize: '12px',
          fontWeight: 500,
          textDecoration: 'none',
        }}
      >
        Download PDF report
      </a>
      <button
        type="button"
        onClick={handleEmailReport}
        disabled={sending}
        style={{
          backgroundColor: '#0F3B4C',
          color: '#FFFFFF',
          border: 'none',
          borderRadius: '8px',
          padding: '6px 12px',
          fontSize: '12px',
          fontWeight: 500,
          cursor: sending ? 'wait' : 'pointer',
        }}
      >
        {sending ? 'Emailing...' : 'Email report to owner'}
      </button>
      {statusMsg && <span style={{ fontSize: '12px', color: '#1E2A32' }}>{statusMsg}</span>}
    </div>
  )
}
