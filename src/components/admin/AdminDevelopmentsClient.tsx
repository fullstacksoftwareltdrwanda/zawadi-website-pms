'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Building2, Eye, Pencil, Plus, Trash2 } from 'lucide-react'

export interface AdminDevelopmentRow {
  id: string
  slug: string
  name: string
  location: string
  progressStage: string
  progressPercent: number
  published: boolean
  thumbUrl: string
}

const STAGE_LABELS: Record<string, string> = {
  planning: 'Planning',
  foundation: 'Foundation',
  structure: 'Structure',
  roofing: 'Roofing',
  finishing: 'Finishing',
  completed: 'Completed',
}

export default function AdminDevelopmentsClient({
  initialItems,
}: {
  initialItems: AdminDevelopmentRow[]
}) {
  const [items, setItems] = useState(initialItems)
  const [toast, setToast] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const remove = async (row: AdminDevelopmentRow) => {
    if (!window.confirm(`Delete "${row.name}"?`)) return
    setBusyId(row.id)
    try {
      const res = await fetch(`/api/admin/developments/${row.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== row.id))
        notify('Development deleted.')
      }
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Developments</h1>
          <p className="zawa-admin-subtitle">{items.length} projects</p>
        </div>
        <div className="zawa-admin-head__right">
          {toast && (
            <div role="status" className="zawa-admin-toast">
              {toast}
            </div>
          )}
          <Link href="/zawa/admin/developments/new" className="zawa-admin-primary-btn">
            <Plus size={15} aria-hidden="true" />
            <span>Add development</span>
          </Link>
        </div>
      </div>

      <div className="zawa-card">
        <div className="zawa-table-wrap">
          <table className="zawa-table">
            <thead>
              <tr>
                <th>Cover</th>
                <th>Development</th>
                <th>Stage</th>
                <th>Progress</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="zawa-table__empty">
                    No developments yet.{' '}
                    <Link href="/zawa/admin/developments/new" className="zawa-link">
                      Add your first development
                    </Link>
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      {row.thumbUrl ? (
                        <img src={row.thumbUrl} alt="" className="zawa-thumb" />
                      ) : (
                        <div className="zawa-thumb zawa-thumb--empty">
                          <Building2 size={16} aria-hidden="true" />
                        </div>
                      )}
                    </td>
                    <td>
                      <Link
                        href={`/zawa/admin/developments/edit?id=${row.id}`}
                        className="zawa-row-title"
                      >
                        {row.name}
                      </Link>
                      <div className="zawa-row-meta">{row.location}</div>
                    </td>
                    <td>{STAGE_LABELS[row.progressStage] || row.progressStage}</td>
                    <td className="tabular-nums">{row.progressPercent}%</td>
                    <td>
                      <span
                        className={`zawa-pill ${row.published ? 'zawa-pill--success' : 'zawa-pill--warning'}`}
                      >
                        {row.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td>
                      <div className="zawa-actions">
                        <Link
                          href={`/zawa/admin/developments/edit?id=${row.id}`}
                          className="zawa-icon-btn"
                          title="Edit development"
                        >
                          <Pencil size={15} />
                        </Link>
                        {row.published && row.slug && (
                          <Link
                            href={`/developments/${row.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="zawa-icon-btn"
                            title="View live page"
                          >
                            <Eye size={15} />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => remove(row)}
                          disabled={busyId === row.id}
                          className="zawa-icon-btn zawa-icon-btn--danger"
                          title="Delete development"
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
