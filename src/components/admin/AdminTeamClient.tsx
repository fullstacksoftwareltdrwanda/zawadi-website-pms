'use client'

import React, { useState } from 'react'
import { Eye, EyeOff, Pencil, Trash2, Upload, User, X } from 'lucide-react'

interface PhotoItem {
  id: string
  alt: string
  thumbUrl: string
}

export interface AdminTeamRow {
  id: string
  name: string
  role: string
  roleFr: string
  bio: string
  bioFr: string
  sort: number
  published: boolean
  photo: PhotoItem | null
}

export default function AdminTeamClient({ initialItems }: { initialItems: AdminTeamRow[] }) {
  const [items, setItems] = useState<AdminTeamRow[]>(initialItems)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [roleFr, setRoleFr] = useState('')
  const [bio, setBio] = useState('')
  const [bioFr, setBioFr] = useState('')
  const [sort, setSort] = useState('0')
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
    setName('')
    setRole('')
    setRoleFr('')
    setBio('')
    setBioFr('')
    setSort('0')
    setPublished(false)
    setPhoto(null)
    setError('')
  }

  const startEdit = (row: AdminTeamRow) => {
    setEditingId(row.id)
    setName(row.name)
    setRole(row.role)
    setRoleFr(row.roleFr)
    setBio(row.bio)
    setBioFr(row.bioFr)
    setSort(String(row.sort))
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
      fd.append('usage', 'team')
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        credentials: 'include',
        body: fd,
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.uploaded?.[0]) {
        throw new Error(json?.error || 'Portrait upload failed.')
      }
      const item = json.uploaded[0]
      setPhoto({
        id: String(item.id),
        alt: item.alt || file.name,
        thumbUrl: item.thumbUrl || `/api/private-media/${item.id}`,
      })
    } catch (err: any) {
      setError(err?.message || 'Portrait upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !role.trim()) {
      setError('Full name and role are required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const url = editingId ? `/api/admin/team/${editingId}` : '/api/admin/team'
      const res = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: name.trim(),
          role: role.trim(),
          roleFr: roleFr.trim(),
          bio: bio.trim(),
          bioFr: bioFr.trim(),
          sort: Number(sort) || 0,
          published,
          photoId: photo?.id || null,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Could not save team member.')
        return
      }
      const saved: AdminTeamRow = {
        id: String(json.item.id),
        name: name.trim(),
        role: role.trim(),
        roleFr: roleFr.trim(),
        bio: bio.trim(),
        bioFr: bioFr.trim(),
        sort: Number(sort) || 0,
        published,
        photo,
      }
      if (editingId) {
        setItems((prev) => prev.map((r) => (r.id === editingId ? saved : r)))
        notify('Team member updated.')
      } else {
        setItems((prev) => [...prev, saved])
        notify('Team member added.')
      }
      resetForm()
    } finally {
      setSaving(false)
    }
  }

  const togglePublished = async (row: AdminTeamRow) => {
    const res = await fetch(`/api/admin/team/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ published: !row.published }),
    })
    if (res.ok) {
      setItems((prev) =>
        prev.map((item) => (item.id === row.id ? { ...item, published: !item.published } : item))
      )
      notify(!row.published ? 'Now visible on website.' : 'Moved to draft.')
    }
  }

  const remove = async (row: AdminTeamRow) => {
    if (!window.confirm(`Delete "${row.name}"?`)) return
    const res = await fetch(`/api/admin/team/${row.id}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== row.id))
      if (editingId === row.id) resetForm()
      notify('Team member deleted.')
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Team</h1>
          <p className="zawa-admin-subtitle">{items.length} members</p>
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
            {editingId ? 'Edit team member' : 'Add team member'}
          </h2>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="tm-name">
                Full name *
              </label>
              <input
                id="tm-name"
                className="zawa-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Michelle Samatha"
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="tm-role">
                Role *
              </label>
              <input
                id="tm-role"
                className="zawa-input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Owner"
              />
            </div>
            <div className="zawa-col-2">
              <label className="zawa-label" htmlFor="tm-sort">
                Order
              </label>
              <input
                id="tm-sort"
                type="number"
                className="zawa-input"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              />
            </div>
            <div className="zawa-col-2 zawa-checkbox-align">
              <label className="zawa-check-row">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                <span>Show on site</span>
              </label>
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="tm-bio">
                Short bio
              </label>
              <textarea
                id="tm-bio"
                className="zawa-textarea"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label">Portrait photo (no watermark)</label>
              <label className="zawa-upload-box">
                <Upload size={16} aria-hidden="true" />
                <span>{uploading ? 'Uploading...' : 'Choose portrait'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={handlePhotoUpload}
                  hidden
                />
              </label>
              {photo && (
                <div className="zawa-main-preview" style={{ maxWidth: 160 }}>
                  <img src={photo.thumbUrl} alt={photo.alt} style={{ height: 120 }} />
                  <button
                    type="button"
                    className="zawa-photo-remove"
                    onClick={() => setPhoto(null)}
                    aria-label="Remove portrait"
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
                value={roleFr}
                onChange={(e) => setRoleFr(e.target.value)}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label">Bio (French, optional)</label>
              <input
                className="zawa-input"
                value={bioFr}
                onChange={(e) => setBioFr(e.target.value)}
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
              {saving ? 'Saving...' : editingId ? 'Update member' : 'Save member'}
            </button>
          </div>
        </div>
      </form>

      <div className="zawa-card zawa-mt">
        <div className="zawa-table-wrap">
          <table className="zawa-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="zawa-table__empty">
                    No team members yet.
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      {row.photo ? (
                        <img
                          src={row.photo.thumbUrl}
                          alt=""
                          className="zawa-thumb"
                          style={{ width: 46, height: 46, borderRadius: 999 }}
                        />
                      ) : (
                        <div
                          className="zawa-thumb zawa-thumb--empty"
                          style={{ width: 46, height: 46, borderRadius: 999 }}
                        >
                          <User size={16} aria-hidden="true" />
                        </div>
                      )}
                    </td>
                    <td className="zawa-row-title">{row.name}</td>
                    <td>{row.role}</td>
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
                          title={row.published ? 'Move to draft' : 'Publish'}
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
