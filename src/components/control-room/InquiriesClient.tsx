'use client'

import React, { useState } from 'react'
import { Eye, Trash2, X } from 'lucide-react'

export interface WhatsAppIntentRow {
  id: string
  type: 'visit' | 'booking'
  reference: string
  propertyTitle: string
  location: string
  fee: number
  feeCurrency: string
  status: 'new' | 'in_conversation' | 'confirmed' | 'completed' | 'cancelled'
  adminNote: string
  locale: string
  deviceType: string
  createdAt: string
}

export interface MeetingInquiryRow {
  id: string
  name: string
  email: string
  phone: string
  propertyTitle: string
  preferredTime: string
  message: string
  status: 'new' | 'handled'
  createdAt: string
}

export default function InquiriesClient({
  initialIntents,
  initialMeetings,
}: {
  initialIntents: WhatsAppIntentRow[]
  initialMeetings: MeetingInquiryRow[]
}) {
  const [tab, setTab] = useState<'whatsapp' | 'meetings'>('whatsapp')
  const [intents, setIntents] = useState<WhatsAppIntentRow[]>(initialIntents)
  const [meetings, setMeetings] = useState<MeetingInquiryRow[]>(initialMeetings)
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingInquiryRow | null>(null)
  const [toast, setToast] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const updateIntentStatus = async (
    row: WhatsAppIntentRow,
    status: WhatsAppIntentRow['status']
  ) => {
    setBusyId(row.id)
    try {
      const res = await fetch(`/api/admin/intents/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        setIntents((prev) => prev.map((i) => (i.id === row.id ? { ...i, status } : i)))
        notify('Status updated.')
      }
    } finally {
      setBusyId(null)
    }
  }

  const deleteIntent = async (row: WhatsAppIntentRow) => {
    if (!window.confirm(`Delete request for ${row.propertyTitle}?`)) return
    setBusyId(row.id)
    try {
      const res = await fetch(`/api/admin/intents/${row.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (res.ok) {
        setIntents((prev) => prev.filter((i) => i.id !== row.id))
        notify('Request deleted.')
      }
    } finally {
      setBusyId(null)
    }
  }

  const updateMeetingStatus = async (row: MeetingInquiryRow, status: 'new' | 'handled') => {
    setBusyId(row.id)
    try {
      const res = await fetch(`/api/admin/contacts/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        setMeetings((prev) => prev.map((i) => (i.id === row.id ? { ...i, status } : i)))
        if (selectedMeeting?.id === row.id) setSelectedMeeting({ ...row, status })
        notify('Status updated.')
      }
    } finally {
      setBusyId(null)
    }
  }

  const deleteMeeting = async (row: MeetingInquiryRow) => {
    if (!window.confirm(`Delete inquiry from ${row.name}?`)) return
    setBusyId(row.id)
    try {
      const res = await fetch(`/api/admin/contacts/${row.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (res.ok) {
        setMeetings((prev) => prev.filter((i) => i.id !== row.id))
        if (selectedMeeting?.id === row.id) setSelectedMeeting(null)
        notify('Inquiry deleted.')
      }
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Inquiries</h1>
          <p className="zawa-admin-subtitle">
            WhatsApp visit &amp; booking requests and property inquiries
          </p>
        </div>
        {toast && (
          <div role="status" className="zawa-admin-toast">
            {toast}
          </div>
        )}
      </div>

      <div className="zawa-tabs">
        <button
          type="button"
          className={`zawa-tab${tab === 'whatsapp' ? ' is-active' : ''}`}
          onClick={() => setTab('whatsapp')}
        >
          <span>WhatsApp Requests</span>
          <span className="zawa-tab__count">{intents.length}</span>
        </button>
        <button
          type="button"
          className={`zawa-tab${tab === 'meetings' ? ' is-active' : ''}`}
          onClick={() => setTab('meetings')}
        >
          <span>Meeting Requests</span>
          <span className="zawa-tab__count">{meetings.length}</span>
        </button>
      </div>

      {tab === 'whatsapp' ? (
        <div className="zawa-card">
          <div className="zawa-table-wrap">
            <table className="zawa-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Property</th>
                  <th>Listed Fee</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {intents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="zawa-table__empty">
                      No WhatsApp requests yet.
                    </td>
                  </tr>
                ) : (
                  intents.map((row) => (
                    <tr key={row.id}>
                      <td style={{ whiteSpace: 'nowrap', color: '#52626D', fontSize: 12.5 }}>
                        {new Date(row.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td>
                        <span
                          className={`zawa-pill zawa-pill--${row.type === 'booking' ? 'warning' : 'info'}`}
                        >
                          {row.type === 'booking' ? 'Booking' : 'Visit'}
                        </span>
                      </td>
                      <td>
                        <div className="zawa-row-title">{row.propertyTitle}</div>
                        <div className="zawa-row-meta">
                          {row.reference} · {row.location} · {row.locale.toUpperCase()}
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {row.fee > 0 ? `${row.fee.toLocaleString()} ${row.feeCurrency}` : 'Free'}
                      </td>
                      <td>
                        <select
                          className="zawa-select zawa-select--inline"
                          value={row.status}
                          disabled={busyId === row.id}
                          onChange={(e) =>
                            updateIntentStatus(row, e.target.value as WhatsAppIntentRow['status'])
                          }
                        >
                          <option value="new">New</option>
                          <option value="in_conversation">In Conversation</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="zawa-icon-btn zawa-icon-btn--danger"
                          title="Delete"
                          disabled={busyId === row.id}
                          onClick={() => deleteIntent(row)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="zawa-card">
          <div className="zawa-table-wrap">
            <table className="zawa-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Client</th>
                  <th>Property</th>
                  <th>Preferred Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {meetings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="zawa-table__empty">
                      No meeting requests yet.
                    </td>
                  </tr>
                ) : (
                  meetings.map((row) => (
                    <tr key={row.id}>
                      <td style={{ whiteSpace: 'nowrap', color: '#52626D', fontSize: 12.5 }}>
                        {new Date(row.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td>
                        <div className="zawa-row-title">{row.name}</div>
                        <div className="zawa-row-meta">
                          {row.email || '—'}
                          {row.phone ? ` · ${row.phone}` : ''}
                        </div>
                      </td>
                      <td>{row.propertyTitle || 'General'}</td>
                      <td>{row.preferredTime || '—'}</td>
                      <td>
                        <select
                          className="zawa-select zawa-select--inline"
                          value={row.status}
                          disabled={busyId === row.id}
                          onChange={(e) =>
                            updateMeetingStatus(row, e.target.value as 'new' | 'handled')
                          }
                        >
                          <option value="new">New</option>
                          <option value="handled">Handled</option>
                        </select>
                      </td>
                      <td>
                        <div className="zawa-actions">
                          <button
                            type="button"
                            className="zawa-icon-btn"
                            title="View message"
                            onClick={() => setSelectedMeeting(row)}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            className="zawa-icon-btn zawa-icon-btn--danger"
                            title="Delete"
                            disabled={busyId === row.id}
                            onClick={() => deleteMeeting(row)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedMeeting && (
        <div
          className="cr-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedMeeting(null)}
        >
          <div className="cr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cr-modal__head">
              <h2 className="cr-modal__title">Meeting request · {selectedMeeting.name}</h2>
              <button
                type="button"
                className="zawa-icon-btn"
                onClick={() => setSelectedMeeting(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="cr-modal__body">
              {selectedMeeting.email && (
                <div className="cr-detail-row">
                  <div className="cr-detail-label">Email</div>
                  <div>{selectedMeeting.email}</div>
                </div>
              )}
              {selectedMeeting.phone && (
                <div className="cr-detail-row">
                  <div className="cr-detail-label">Phone</div>
                  <div>{selectedMeeting.phone}</div>
                </div>
              )}
              {selectedMeeting.preferredTime && (
                <div className="cr-detail-row">
                  <div className="cr-detail-label">Preferred Time</div>
                  <div>{selectedMeeting.preferredTime}</div>
                </div>
              )}
              <div className="cr-detail-row">
                <div className="cr-detail-label">Message</div>
                <div className="cr-message-box">{selectedMeeting.message}</div>
              </div>
            </div>
            <div className="cr-modal__foot">
              <button
                type="button"
                className="zawa-btn-secondary"
                onClick={() => setSelectedMeeting(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
