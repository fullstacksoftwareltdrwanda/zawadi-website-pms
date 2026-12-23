'use client'

import React, { useState } from 'react'
import { Check, Eye, Mail, Search, Trash2, X } from 'lucide-react'

export interface ContactRow {
  id: string
  name: string
  email: string
  phone: string
  type: 'inquiry' | 'meeting'
  preferredTime: string
  message: string
  propertyTitle: string
  status: 'new' | 'handled'
  createdAt: string
}

export default function ContactsClient({ initialItems }: { initialItems: ContactRow[] }) {
  const [items, setItems] = useState<ContactRow[]>(initialItems)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'handled'>('all')
  const [selected, setSelected] = useState<ContactRow | null>(null)
  const [toast, setToast] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const filtered = items.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      item.name.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.phone.toLowerCase().includes(q) ||
      item.message.toLowerCase().includes(q)
    )
  })

  const markStatus = async (row: ContactRow, status: 'new' | 'handled') => {
    setBusyId(row.id)
    try {
      const res = await fetch(`/api/admin/contacts/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        setItems((prev) => prev.map((i) => (i.id === row.id ? { ...i, status } : i)))
        if (selected?.id === row.id) setSelected({ ...row, status })
        notify(status === 'handled' ? 'Marked as read.' : 'Marked as new.')
      }
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (row: ContactRow) => {
    if (!window.confirm(`Delete message from ${row.name}?`)) return
    setBusyId(row.id)
    try {
      const res = await fetch(`/api/admin/contacts/${row.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== row.id))
        if (selected?.id === row.id) setSelected(null)
        notify('Message deleted.')
      }
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Contacts</h1>
          <p className="zawa-admin-subtitle">
            {items.filter((i) => i.status === 'new').length} unread · {items.length} total messages
          </p>
        </div>
        {toast && (
          <div role="status" className="zawa-admin-toast">
            {toast}
          </div>
        )}
      </div>

      <div className="zawa-card">
        <div className="zawa-toolbar">
          <div className="zawa-search-wrap">
            <Search size={15} className="zawa-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="zawa-input zawa-input--with-icon"
              placeholder="Search sender, email, or message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="zawa-select zawa-toolbar__select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
          >
            <option value="all">All statuses</option>
            <option value="new">New (Unread)</option>
            <option value="handled">Read</option>
          </select>
        </div>

        <div className="zawa-table-wrap">
          <table className="zawa-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Sender</th>
                <th>Message</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="zawa-table__empty">
                    No messages found.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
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
                    <td>
                      <div className="zawa-truncate">{row.message}</div>
                      {row.propertyTitle && (
                        <div className="zawa-row-meta">Property: {row.propertyTitle}</div>
                      )}
                    </td>
                    <td>
                      <span
                        className={`zawa-pill zawa-pill--${row.status === 'new' ? 'danger' : 'neutral'}`}
                      >
                        {row.status === 'new' ? 'New' : 'Read'}
                      </span>
                    </td>
                    <td>
                      <div className="zawa-actions">
                        <button
                          type="button"
                          className="zawa-icon-btn"
                          title="View full message"
                          onClick={() => setSelected(row)}
                        >
                          <Eye size={14} />
                        </button>
                        {row.status === 'new' ? (
                          <button
                            type="button"
                            className="zawa-icon-btn"
                            title="Mark as read"
                            disabled={busyId === row.id}
                            onClick={() => markStatus(row, 'handled')}
                          >
                            <Check size={14} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="zawa-icon-btn"
                            title="Mark as unread"
                            disabled={busyId === row.id}
                            onClick={() => markStatus(row, 'new')}
                          >
                            <Mail size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="zawa-icon-btn zawa-icon-btn--danger"
                          title="Delete"
                          disabled={busyId === row.id}
                          onClick={() => remove(row)}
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

      {selected && (
        <div
          className="cr-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div className="cr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cr-modal__head">
              <h2 className="cr-modal__title">Message from {selected.name}</h2>
              <button
                type="button"
                className="zawa-icon-btn"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="cr-modal__body">
              <div className="cr-detail-row">
                <div className="cr-detail-label">From</div>
                <div>{selected.name}</div>
              </div>
              {selected.email && (
                <div className="cr-detail-row">
                  <div className="cr-detail-label">Email</div>
                  <a href={`mailto:${selected.email}`} className="zawa-link">
                    {selected.email}
                  </a>
                </div>
              )}
              {selected.phone && (
                <div className="cr-detail-row">
                  <div className="cr-detail-label">Phone / WhatsApp</div>
                  <a href={`tel:${selected.phone}`} className="zawa-link">
                    {selected.phone}
                  </a>
                </div>
              )}
              {selected.propertyTitle && (
                <div className="cr-detail-row">
                  <div className="cr-detail-label">Property</div>
                  <div>{selected.propertyTitle}</div>
                </div>
              )}
              {selected.preferredTime && (
                <div className="cr-detail-row">
                  <div className="cr-detail-label">Preferred meeting time</div>
                  <div>{selected.preferredTime}</div>
                </div>
              )}
              <div className="cr-detail-row">
                <div className="cr-detail-label">Message</div>
                <div className="cr-message-box">{selected.message}</div>
              </div>
            </div>
            <div className="cr-modal__foot">
              {selected.status === 'new' && (
                <button
                  type="button"
                  className="zawa-admin-primary-btn"
                  onClick={() => markStatus(selected, 'handled')}
                >
                  <Check size={14} />
                  <span>Mark as read</span>
                </button>
              )}
              <button
                type="button"
                className="zawa-btn-secondary"
                onClick={() => setSelected(null)}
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
