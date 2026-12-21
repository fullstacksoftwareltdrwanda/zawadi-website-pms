'use client'

import React, { useState } from 'react'

export default function CampaignSendButtonClient({ campaignId }: { campaignId: string }) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSend = async () => {
    setMessage('')
    setLoading(true)
    try {
      const subRes = await fetch('/api/subscribers?where[status][equals]=confirmed&limit=1', {
        credentials: 'include',
      })
      const subData = subRes.ok ? await subRes.json() : { totalDocs: 0 }
      const count = subData?.totalDocs ?? 0

      if (count === 0) {
        setMessage('There are currently 0 confirmed subscribers.')
        setLoading(false)
        return
      }

      const ok = window.confirm(
        `Send this newsletter now to ${count} confirmed subscriber${count === 1 ? '' : 's'}? Save edits first.`
      )
      if (!ok) {
        setLoading(false)
        return
      }

      const res = await fetch(`/api/admin/campaigns/${campaignId}/send`, {
        method: 'POST',
        credentials: 'include',
      })
      const json = await res.json()
      if (res.ok) {
        setMessage(`Sent to ${json.recipientCount} subscriber(s).`)
      } else {
        setMessage(json.error || 'Could not send newsletter.')
      }
    } catch {
      setMessage('Request failed while sending newsletter.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <button
        type="button"
        onClick={handleSend}
        disabled={loading}
        style={{
          backgroundColor: '#FFFFFF',
          color: '#0F3B4C',
          border: '1px solid #0F3B4C',
          borderRadius: '8px',
          padding: '7px 14px',
          fontSize: '13px',
          fontWeight: 500,
          cursor: loading ? 'wait' : 'pointer',
        }}
      >
        {loading ? 'Sending...' : 'Send to confirmed subscribers'}
      </button>
      {message && <span style={{ fontSize: '12px', color: '#13212A' }}>{message}</span>}
    </div>
  )
}
