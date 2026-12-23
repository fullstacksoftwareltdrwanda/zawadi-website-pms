'use client'

import React, { useState } from 'react'
import { Download, Search, Trash2 } from 'lucide-react'

export interface SubscriberRow {
  id: string
  email: string
  name: string
  locale: string
  status: 'pending' | 'confirmed' | 'unsubscribed'
  createdAt: string
}

export default function SubscribersClient({ initialItems }: { initialItems: SubscriberRow[] }) {
  const [items, setItems] = useState<SubscriberRow[]>(initialItems)
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const filtered = items.filter((s) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return s.email.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
  })

  const remove = async (row: SubscriberRow) => {
    if (!window.confirm(`Remove subscriber ${row.email}?`)) return
    setBusyId(row.id)
    try {
      const res = await fetch(`/api/admin/subscribers/${row.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== row.id))
        notify('Subscriber removed.')
      }
    } finally {
      setBusyId(null)
    }
  }

  const badgeTone = (status: SubscriberRow['status']) => {
    if (status === 'confirmed') return 'success'
    if (status === 'pending') return 'warning'
    return 'neutral'
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Subscribers</h1>
          <p className="zawa-admin-subtitle">
            {items.filter((s) => s.status === 'confirmed').length} confirmed · {items.length} total
          </p>
        </div>
        <div className="zawa-admin-head__right">
          {toast && (
            <div role="status" className="zawa-admin-toast">
              {toast}
            </div>
          )}
          <a href="/api/admin/subscribers.csv" className="zawa-btn-outline">
            <Download size={14} />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      <div className="zawa-card">
        <div className="zawa-toolbar">
          <div className="zawa-search-wrap">
            <Search size={15} className="zawa-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="zawa-input zawa-input--with-icon"
              placeholder="Search email or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="zawa-table-wrap">
          <table className="zawa-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Email</th>
                <th>Language</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="zawa-table__empty">
                    No subscribers yet.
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
                      <div className="zawa-row-title">{row.email}</div>
                      {row.name && <div className="zawa-row-meta">{row.name}</div>}
                    </td>
                    <td>{row.locale.toUpperCase()}</td>
                    <td>
                      <span className={`zawa-pill zawa-pill--${badgeTone(row.status)}`}>
                        {row.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="zawa-icon-btn zawa-icon-btn--danger"
                        title="Remove subscriber"
                        disabled={busyId === row.id}
                        onClick={() => remove(row)}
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
    </div>
  )
}
