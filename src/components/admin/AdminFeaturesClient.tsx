'use client'

import React, { useState } from 'react'
import { Check, Pencil, Trash2, X } from 'lucide-react'

interface FeatureRow {
  id: string
  name: string
  kind: 'feature' | 'amenity' | 'ideal_for'
  icon: string
}

const GROUPS: Array<{ key: FeatureRow['kind']; label: string }> = [
  { key: 'feature', label: 'Property features' },
  { key: 'amenity', label: 'Amenities' },
  { key: 'ideal_for', label: 'Ideal for' },
]

export default function AdminFeaturesClient({ initialItems }: { initialItems: FeatureRow[] }) {
  const [items, setItems] = useState<FeatureRow[]>(initialItems)
  const [name, setName] = useState('')
  const [nameFr, setNameFr] = useState('')
  const [kind, setKind] = useState<FeatureRow['kind']>('feature')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Enter a name.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/admin/features', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: name.trim(), nameFr: nameFr.trim(), kind }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Could not add item.')
        return
      }
      setItems((prev) => [
        ...prev,
        { id: String(json.item.id), name: name.trim(), kind, icon: json.item.icon || 'shield-check' },
      ])
      setName('')
      setNameFr('')
      notify('Added to checklist.')
    } finally {
      setSaving(false)
    }
  }

  const saveEdit = async (row: FeatureRow) => {
    if (!editName.trim()) return
    const res = await fetch(`/api/admin/features/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ name: editName.trim(), kind: row.kind }),
    })
    if (res.ok) {
      setItems((prev) =>
        prev.map((i) => (i.id === row.id ? { ...i, name: editName.trim() } : i))
      )
      setEditingId(null)
      notify('Updated.')
    } else {
      const json = await res.json().catch(() => null)
      setError(json?.error || 'Could not update item.')
    }
  }

  const remove = async (row: FeatureRow) => {
    if (!window.confirm(`Remove "${row.name}"?`)) return
    const res = await fetch(`/api/admin/features/${row.id}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== row.id))
      notify('Removed.')
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Features &amp; amenities</h1>
          <p className="zawa-admin-subtitle">Checkboxes shown on Add / Edit Property</p>
        </div>
        {toast && (
          <div role="status" className="zawa-admin-toast">
            {toast}
          </div>
        )}
      </div>

      {error && <div className="zawa-alert zawa-alert--danger">{error}</div>}

      <form onSubmit={addItem} className="zawa-card zawa-form-card">
        <div className="zawa-form-section zawa-form-section--last">
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="feat-name">
                Name *
              </label>
              <input
                id="feat-name"
                className="zawa-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Swimming Pool"
              />
            </div>
            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="feat-name-fr">
                French name (optional)
              </label>
              <input
                id="feat-name-fr"
                className="zawa-input"
                value={nameFr}
                onChange={(e) => setNameFr(e.target.value)}
                placeholder="e.g. Piscine"
              />
            </div>
            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="feat-kind">
                Group
              </label>
              <select
                id="feat-kind"
                className="zawa-select"
                value={kind}
                onChange={(e) => setKind(e.target.value as FeatureRow['kind'])}
              >
                <option value="feature">Property Feature</option>
                <option value="amenity">Amenity</option>
                <option value="ideal_for">Ideal For</option>
              </select>
            </div>
            <div className="zawa-col-2 zawa-align-end">
              <button type="submit" className="zawa-admin-primary-btn zawa-full" disabled={saving}>
                Add item
              </button>
            </div>
          </div>
        </div>
      </form>

      <div className="zawa-grid zawa-grid--3 zawa-mt">
        {GROUPS.map((group) => {
          const list = items.filter((i) => i.kind === group.key)
          return (
            <div key={group.key} className="zawa-card zawa-group-card">
              <div className="zawa-group-card__head">
                <h2 className="zawa-section-title">{group.label}</h2>
                <span className="zawa-pill zawa-pill--neutral">{list.length}</span>
              </div>
              {list.length === 0 ? (
                <p className="zawa-muted">No items yet.</p>
              ) : (
                <ul className="zawa-simple-list">
                  {list.map((row) => (
                    <li key={row.id}>
                      {editingId === row.id ? (
                        <div className="zawa-inline-group zawa-full">
                          <input
                            className="zawa-input"
                            style={{ minHeight: 32, padding: '4px 8px', fontSize: 13 }}
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            autoFocus
                          />
                          <button
                            type="button"
                            className="zawa-icon-btn"
                            onClick={() => saveEdit(row)}
                            title="Save"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            className="zawa-icon-btn"
                            onClick={() => setEditingId(null)}
                            title="Cancel"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span>{row.name}</span>
                          <div className="zawa-actions">
                            <button
                              type="button"
                              className="zawa-icon-btn"
                              onClick={() => {
                                setEditingId(row.id)
                                setEditName(row.name)
                              }}
                              title={`Edit ${row.name}`}
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              className="zawa-icon-btn zawa-icon-btn--danger"
                              onClick={() => remove(row)}
                              title={`Delete ${row.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
