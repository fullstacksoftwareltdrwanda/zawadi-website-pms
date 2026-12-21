'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Eye, FileText, Pencil, Plus, Trash2 } from 'lucide-react'

export interface AdminBlogRow {
  id: string
  slug: string
  title: string
  category: string
  authorName: string
  published: boolean
  thumbUrl: string
  updatedAt: string
}

const CAT_LABELS: Record<string, string> = {
  news: 'Market News',
  guides: 'Guides',
  design: 'Interior & Design',
  rental: 'Rental Insights',
}

export default function AdminBlogClient({ initialItems }: { initialItems: AdminBlogRow[] }) {
  const [items, setItems] = useState(initialItems)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [toast, setToast] = useState('')

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const remove = async (row: AdminBlogRow) => {
    if (!window.confirm(`Delete "${row.title}"?`)) return
    setBusyId(row.id)
    try {
      const res = await fetch(`/api/admin/posts/${row.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== row.id))
        notify('Article deleted.')
      }
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Blog</h1>
          <p className="zawa-admin-subtitle">{items.length} articles</p>
        </div>
        <div className="zawa-admin-head__right">
          {toast && (
            <div role="status" className="zawa-admin-toast">
              {toast}
            </div>
          )}
          <Link href="/zawa/admin/blog/new" className="zawa-admin-primary-btn">
            <Plus size={15} aria-hidden="true" />
            <span>Add post</span>
          </Link>
        </div>
      </div>

      <div className="zawa-card">
        <div className="zawa-table-wrap">
          <table className="zawa-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="zawa-table__empty">
                    No blog posts yet.{' '}
                    <Link href="/zawa/admin/blog/new" className="zawa-link">
                      Write your first article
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
                          <FileText size={16} aria-hidden="true" />
                        </div>
                      )}
                    </td>
                    <td>
                      <Link href={`/zawa/admin/blog/edit?id=${row.id}`} className="zawa-row-title">
                        {row.title}
                      </Link>
                      <div className="zawa-row-meta">{row.authorName}</div>
                    </td>
                    <td>{CAT_LABELS[row.category] || row.category}</td>
                    <td>
                      <span
                        className={`zawa-pill ${row.published ? 'zawa-pill--success' : 'zawa-pill--warning'}`}
                      >
                        {row.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="zawa-row-meta">
                      {new Date(row.updatedAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td>
                      <div className="zawa-actions">
                        <Link
                          href={`/zawa/admin/blog/edit?id=${row.id}`}
                          className="zawa-icon-btn"
                          title="Edit post"
                        >
                          <Pencil size={15} />
                        </Link>
                        {row.published && row.slug && (
                          <Link
                            href={`/blog/${row.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="zawa-icon-btn"
                            title="View live article"
                          >
                            <Eye size={15} />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => remove(row)}
                          disabled={busyId === row.id}
                          className="zawa-icon-btn zawa-icon-btn--danger"
                          title="Delete post"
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
