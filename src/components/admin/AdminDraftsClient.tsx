'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Trash2 } from 'lucide-react'

interface DraftRow {
  id: string
  title: string
  meta: string
  updatedAt: string
  editHref: string
}

interface DraftsPayload {
  properties: DraftRow[]
  developments: DraftRow[]
  posts: DraftRow[]
  team: DraftRow[]
}

type TabKey = 'properties' | 'developments' | 'posts' | 'team'

const COLLECTION_FOR_TAB: Record<TabKey, string> = {
  properties: 'properties',
  developments: 'developments',
  posts: 'posts',
  team: 'team-members',
}

export default function AdminDraftsClient({ initialData }: { initialData: DraftsPayload }) {
  const [data, setData] = useState<DraftsPayload>(initialData)
  const [tab, setTab] = useState<TabKey>('properties')
  const [toast, setToast] = useState('')

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const remove = async (type: TabKey, id: string) => {
    if (!window.confirm('Delete this draft?')) return
    const res = await fetch(`/api/admin/drafts/${COLLECTION_FOR_TAB[type]}/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.ok) {
      setData((prev) => ({
        ...prev,
        [type]: prev[type].filter((item) => item.id !== id),
      }))
      notify('Draft deleted.')
    }
  }

  const rows = data[tab]

  const tabs: Array<{ key: TabKey; label: string; count: number }> = [
    { key: 'properties', label: 'Properties', count: data.properties.length },
    { key: 'developments', label: 'Developments', count: data.developments.length },
    { key: 'posts', label: 'Blog posts', count: data.posts.length },
    { key: 'team', label: 'Team members', count: data.team.length },
  ]

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <h1 className="zawa-admin-title">Drafts</h1>
        {toast && (
          <div role="status" className="zawa-admin-toast">
            {toast}
          </div>
        )}
      </div>

      <div className="zawa-tabs">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`zawa-tab ${tab === t.key ? 'is-active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            <span>{t.label}</span>
            <span className="zawa-tab__count">{t.count}</span>
          </button>
        ))}
      </div>

      <div className="zawa-card">
        <div className="zawa-table-wrap">
          <table className="zawa-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Details</th>
                <th>Last updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="zawa-table__empty">
                    No draft items in this tab.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <Link href={row.editHref} className="zawa-row-title">
                        {row.title}
                      </Link>
                    </td>
                    <td className="zawa-row-meta">{row.meta}</td>
                    <td className="zawa-row-meta">
                      {new Date(row.updatedAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td>
                      <div className="zawa-actions">
                        <Link href={row.editHref} className="zawa-btn-secondary zawa-btn-sm">
                          Continue editing
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(tab, row.id)}
                          className="zawa-icon-btn zawa-icon-btn--danger"
                          title="Delete draft"
                        >
                          <Trash2 size={15} />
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
    </div>
  )
}
