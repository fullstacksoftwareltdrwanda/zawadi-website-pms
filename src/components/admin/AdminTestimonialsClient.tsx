'use client'

import React, { useState } from 'react'
import { Eye, EyeOff, Pencil, Trash2, Upload, X } from 'lucide-react'

interface PhotoItem {
  id: string
  alt: string
  thumbUrl: string
}

export interface AdminTestimonialRow {
  id: string
  authorName: string
  authorRole: string
  authorRoleFr: string
  quote: string
  quoteFr: string
  published: boolean
  photo: PhotoItem | null
}

export default function AdminTestimonialsClient({
  initialItems,
}: {
  initialItems: AdminTestimonialRow[]
}) {
  const [items, setItems] = useState<AdminTestimonialRow[]>(initialItems)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [authorName, setAuthorName] = useState('')
  const [authorRole, setAuthorRole] = useState('')
  const [authorRoleFr, setAuthorRoleFr] = useState('')
  const [quote, setQuote] = useState('')
  const [quoteFr, setQuoteFr] = useState('')
  const [published, setPublished] = useState(false)
  const [photo, setPhoto] = useState<PhotoItem | null>(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const resetForm = () => {
    setEditingId(null)
    setAuthorName('')
    setAuthorRole('')
    setAuthorRoleFr('')
    setQuote('')
    setQuoteFr('')
    setPublished(false)
    setPhoto(null)
    setError('')
  }

  const startEdit = (row: AdminTestimonialRow) => {
    setEditingId(row.id)
    setAuthorName(row.authorName)
    setAuthorRole(row.authorRole)
    setAuthorRoleFr(row.authorRoleFr)
    setQuote(row.quote)
    setQuoteFr(row.quoteFr)
    setPublished(row.published)
    setPhoto(row.photo)
    setError('')
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('files', file)
      fd.append('usage', 'testimonial')
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        credentials: 'include',
        body: fd,
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.uploaded?.[0]) throw new Error(json?.error || 'Upload failed.')
      const item = json.uploaded[0]
      setPhoto({
        id: String(item.id),
        alt: item.alt || file.name,
        thumbUrl: item.thumbUrl || `/api/private-media/${item.id}`,
      })
    } catch (err: any) {
      setError(err?.message || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!authorName.trim() || !quote.trim()) {
      setError('Client name and quote are required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const url = editingId ? `/api/admin/testimonials/${editingId}` : '/api/admin/testimonials'
      const res = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          authorName: authorName.trim(),
          authorRole: authorRole.trim(),
          authorRoleFr: authorRoleFr.trim(),
          quote: quote.trim(),
          quoteFr: quoteFr.trim(),
          published,
          photoId: photo?.id || null,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Could not save testimonial.')
        return
      }
      const saved: AdminTestimonialRow = {
        id: String(json.item.id),
        authorName: authorName.trim(),
        authorRole: authorRole.trim(),
        authorRoleFr: authorRoleFr.trim(),
        quote: quote.trim(),
        quoteFr: quoteFr.trim(),
        published,
        photo,
      }
      if (editingId) {
        setItems((prev) => prev.map((r) => (r.id === editingId ? saved : r)))
        notify('Testimonial updated.')
      } else {
        setItems((prev) => [saved, ...prev])
        notify('Testimonial added.')
      }
      resetForm()
    } finally {
      setSaving(false)
    }
  }

  const togglePublished = async (row: AdminTestimonialRow) => {
    const res = await fetch(`/api/admin/testimonials/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ published: !row.published }),
    })
    if (res.ok) {
      setItems((prev) =>
        prev.map((item) => (item.id === row.id ? { ...item, published: !item.published } : item))
      )
      notify(!row.published ? 'Now visible on website.' : 'Hidden.')
    }
  }

  const remove = async (row: AdminTestimonialRow) => {
    if (!window.confirm(`Delete review from "${row.authorName}"?`)) return
    const res = await fetch(`/api/admin/testimonials/${row.id}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== row.id))
      if (editingId === row.id) resetForm()
      notify('Testimonial deleted.')
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Testimonials</h1>
          <p className="zawa-admin-subtitle">{items.length} client reviews</p>
        </div>
        {toast && (
          <div role="status" className="zawa-admin-toast">
            {toast}
          </div>
        )}
      </div>

      {error && <div className="zawa-alert zawa-alert--danger">{error}</div>}

      <form onSubmit={submit} className="zawa-card zawa-form-card">
        <div className="zawa-form-section zawa-form-section--last">
          <h2 className="zawa-section-title">
            {editingId ? 'Edit testimonial' : 'Add testimonial'}
          </h2>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="ts-name">
                Client name *
              </label>
              <input
                id="ts-name"
                className="zawa-input"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="ts-role">
                Role or area (optional)
              </label>
              <input
                id="ts-role"
                className="zawa-input"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                placeholder="e.g. Homeowner in Kigali"
              />
            </div>
            <div className="zawa-col-4 zawa-checkbox-align">
              <label className="zawa-check-row">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                <span>Show on website</span>
              </label>
            </div>
            <div className="zawa-col-8">
              <label className="zawa-label" htmlFor="ts-quote">
                Client review *
              </label>
              <textarea
                id="ts-quote"
                className="zawa-textarea"
                rows={3}
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label">Client photo (optional)</label>
              <label className="zawa-upload-box">
                <Upload size={16} aria-hidden="true" />
                <span>{uploading ? 'Uploading...' : 'Choose photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={handlePhotoUpload}
                  hidden
                />
              </label>
              {photo && (
                <div className="zawa-main-preview" style={{ maxWidth: 140 }}>
                  <img src={photo.thumbUrl} alt={photo.alt} style={{ height: 100 }} />
                  <button
                    type="button"
                    className="zawa-photo-remove"
                    onClick={() => setPhoto(null)}
                  >
                    <X size={13} />
                  </button>
                </div>
              )}
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label">Role (French, optional)</label>
              <input
                className="zawa-input"
                value={authorRoleFr}
                onChange={(e) => setAuthorRoleFr(e.target.value)}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label">Review (French, optional)</label>
              <input
                className="zawa-input"
                value={quoteFr}
                onChange={(e) => setQuoteFr(e.target.value)}
              />
            </div>
          </div>

          <div className="zawa-inline-actions">
            {editingId && (
              <button type="button" className="zawa-btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="zawa-admin-primary-btn"
              disabled={saving || uploading}
            >
              {saving ? 'Saving...' : editingId ? 'Update testimonial' : 'Save testimonial'}
            </button>
          </div>
        </div>
      </form>

      <div className="zawa-card zawa-mt">
        <div className="zawa-table-wrap">
          <table className="zawa-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Review</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="zawa-table__empty">
                    No testimonials added yet.
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="zawa-row-title">{row.authorName}</div>
                      {row.authorRole && <div className="zawa-row-meta">{row.authorRole}</div>}
                    </td>
                    <td className="zawa-truncate">{row.quote}</td>
                    <td>
                      <span
                        className={`zawa-pill ${row.published ? 'zawa-pill--success' : 'zawa-pill--warning'}`}
                      >
                        {row.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td>
                      <div className="zawa-actions">
                        <button
                          type="button"
                          className="zawa-icon-btn"
                          onClick={() => startEdit(row)}
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="zawa-icon-btn"
                          onClick={() => togglePublished(row)}
                          title={row.published ? 'Hide' : 'Publish'}
                        >
                          {row.published ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                        <button
                          type="button"
                          className="zawa-icon-btn zawa-icon-btn--danger"
                          onClick={() => remove(row)}
                          title="Delete"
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
