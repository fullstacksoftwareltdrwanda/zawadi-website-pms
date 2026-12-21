'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { Building2, Eye, Pencil, Search, Star, Trash2 } from 'lucide-react'

export interface AdminPropertyRow {
  id: string
  reference: string
  slug: string
  title: string
  category: string
  listingCategory: string
  propertyType: string
  status: string
  published: boolean
  featured: boolean
  price: number
  currency: string
  pricePeriod: string
  location: string
  thumbUrl: string
}

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  available: { label: 'Available', cls: 'zawa-pill--success' },
  reserved: { label: 'Reserved', cls: 'zawa-pill--warning' },
  occupied: { label: 'Occupied', cls: 'zawa-pill--neutral' },
  under_construction: { label: 'Under construction', cls: 'zawa-pill--info' },
  sold: { label: 'Sold', cls: 'zawa-pill--danger' },
  inactive: { label: 'Inactive', cls: 'zawa-pill--neutral' },
}

const TYPE_LABELS: Record<string, string> = {
  house: 'House',
  apartment: 'Apartment',
  townhouse: 'Townhouse',
  semi_detached: 'Semi Detached',
  studio: 'Studio',
  office: 'Office',
  retail: 'Retail',
  commercial: 'Commercial',
  industrial: 'Industrial',
  land: 'Land',
}

export default function AdminPropertiesClient({
  initialItems,
}: {
  initialItems: AdminPropertyRow[]
}) {
  const [items, setItems] = useState<AdminPropertyRow[]>(initialItems)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [toast, setToast] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (statusFilter === 'draft' && item.published) return false
      if (statusFilter !== 'all' && statusFilter !== 'draft' && item.status !== statusFilter) {
        return false
      }
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q)
      )
    })
  }, [items, query, statusFilter])

  const toggleFeatured = async (item: AdminPropertyRow) => {
    setBusyId(item.id)
    try {
      const res = await fetch(`/api/admin/properties/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ featured: !item.featured }),
      })
      if (res.ok) {
        setItems((prev) =>
          prev.map((row) => (row.id === item.id ? { ...row, featured: !row.featured } : row))
        )
        notify(!item.featured ? 'Marked as featured.' : 'Removed from featured.')
      } else {
        notify('Could not update featured state.')
      }
    } finally {
      setBusyId(null)
    }
  }

  const deleteProperty = async (item: AdminPropertyRow) => {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return
    setBusyId(item.id)
    try {
      const res = await fetch(`/api/admin/properties/${item.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (res.ok) {
        setItems((prev) => prev.filter((row) => row.id !== item.id))
        notify('Property deleted.')
      } else {
        notify('Could not delete property.')
      }
    } finally {
      setBusyId(null)
    }
  }

  const formatPrice = (item: AdminPropertyRow) => {
    if (!item.price || item.price <= 0) return 'No price set'
    const base = `${Number(item.price).toLocaleString()} ${item.currency}`
    if (item.listingCategory === 'rent' && item.pricePeriod === 'monthly') return `${base}/mo`
    if (item.listingCategory === 'rent' && item.pricePeriod === 'yearly') return `${base}/yr`
    return base
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Properties</h1>
          <p className="zawa-admin-subtitle">{items.length} listings in catalog</p>
        </div>
        <div className="zawa-admin-head__right">
          {toast && (
            <div role="status" className="zawa-admin-toast">
              {toast}
            </div>
          )}
        </div>
      </div>

      <div className="zawa-card">
        <div className="zawa-toolbar">
          <div className="zawa-search-wrap">
            <Search className="zawa-search-icon" size={16} aria-hidden="true" />
            <input
              type="search"
              className="zawa-input zawa-input--with-icon"
              placeholder="Search title, area, or code..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="zawa-select zawa-toolbar__select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="draft">Drafts only</option>
            <option value="available">Available</option>
            <option value="reserved">Reserved</option>
            <option value="under_construction">Under construction</option>
            <option value="occupied">Occupied</option>
            <option value="sold">Sold</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="zawa-table-wrap">
          <table className="zawa-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Property</th>
                <th>Type</th>
                <th>Price</th>
                <th>Status</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="zawa-table__empty">
                    No properties match your filter.{' '}
                    <Link href="/zawa/admin/properties/new" className="zawa-link">
                      Add your first property
                    </Link>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const st = STATUS_LABELS[item.status] || {
                    label: item.status,
                    cls: 'zawa-pill--neutral',
                  }
                  return (
                    <tr key={item.id}>
                      <td>
                        {item.thumbUrl ? (
                          <img src={item.thumbUrl} alt="" className="zawa-thumb" />
                        ) : (
                          <div className="zawa-thumb zawa-thumb--empty">
                            <Building2 size={18} aria-hidden="true" />
                          </div>
                        )}
                      </td>
                      <td>
                        <Link
                          href={`/zawa/admin/properties/edit?id=${item.id}`}
                          className="zawa-row-title"
                        >
                          {item.title}
                        </Link>
                        <div className="zawa-row-meta">
                          {item.reference ? `${item.reference} · ` : ''}
                          {item.location}
                        </div>
                      </td>
                      <td>
                        <div>{TYPE_LABELS[item.propertyType] || item.propertyType}</div>
                        <div className="zawa-row-meta">
                          {item.listingCategory === 'rent' ? 'For Rent' : 'For Sale'}
                        </div>
                      </td>
                      <td className="tabular-nums zawa-price-cell">{formatPrice(item)}</td>
                      <td>
                        <div className="zawa-status-stack">
                          <span className={`zawa-pill ${st.cls}`}>{st.label}</span>
                          {!item.published && (
                            <span className="zawa-pill zawa-pill--warning">Draft</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => toggleFeatured(item)}
                          disabled={busyId === item.id}
                          className={`zawa-star-btn ${item.featured ? 'is-active' : ''}`}
                          title={item.featured ? 'Remove from featured' : 'Feature on home page'}
                          aria-label={item.featured ? 'Unfeature property' : 'Feature property'}
                        >
                          <Star
                            size={18}
                            fill={item.featured ? 'currentColor' : 'none'}
                            strokeWidth={1.75}
                          />
                        </button>
                      </td>
                      <td>
                        <div className="zawa-actions">
                          <Link
                            href={`/zawa/admin/properties/edit?id=${item.id}`}
                            className="zawa-icon-btn"
                            title="Edit property"
                          >
                            <Pencil size={15} />
                          </Link>
                          {item.published && item.slug && (
                            <Link
                              href={`/properties/${item.slug}`}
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
                            onClick={() => deleteProperty(item)}
                            disabled={busyId === item.id}
                            className="zawa-icon-btn zawa-icon-btn--danger"
                            title="Delete property"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
