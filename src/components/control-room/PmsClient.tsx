'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Building2,
  Download,
  FileText,
  KeyRound,
  Layers,
  Pencil,
  Plus,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react'

export type PmsTab = 'owners' | 'tenants' | 'units' | 'leases' | 'maintenance' | 'documents'

export interface OptionItem {
  id: string
  label: string
}

export interface PmsOwnerRow {
  id: string
  name: string
  phone: string
  email: string
  notes: string
}

export interface PmsTenantRow {
  id: string
  name: string
  phone: string
}

export interface PmsUnitRow {
  id: string
  propertyId: string
  propertyLabel: string
  label: string
  floor: string
  status: 'vacant' | 'occupied' | 'reserved' | 'maintenance'
  notes: string
}

export interface PmsLeaseRow {
  id: string
  propertyId: string
  propertyLabel: string
  tenantId: string
  tenantName: string
  unitId: string
  unitLabel: string
  startDate: string
  endDate: string
  rentAmount: number
  rentCurrency: 'RWF' | 'USD'
  rentPeriod: 'monthly' | 'yearly'
  depositAmount: string
  status: 'upcoming' | 'active' | 'ended'
  notes: string
}

export interface PmsMaintenanceRow {
  id: string
  title: string
  propertyId: string
  propertyLabel: string
  unitId: string
  unitLabel: string
  description: string
  priority: 'low' | 'normal' | 'urgent'
  status: 'open' | 'in_progress' | 'done'
  vendorName: string
  cost: string
  costCurrency: 'RWF' | 'USD'
}

export interface PmsDocumentRow {
  id: string
  title: string
  filename: string
  mimeType: string
  filesize: number
  linkedLabel: string
  createdAt: string
}

export interface PmsInitialData {
  owners: PmsOwnerRow[]
  tenants: PmsTenantRow[]
  units: PmsUnitRow[]
  leases: PmsLeaseRow[]
  maintenance: PmsMaintenanceRow[]
  documents: PmsDocumentRow[]
  propertyOptions: OptionItem[]
}

const VALID_TABS: PmsTab[] = ['owners', 'tenants', 'units', 'leases', 'maintenance', 'documents']

function formatDate(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10)
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function leaseBadge(status: PmsLeaseRow['status']) {
  if (status === 'active') return 'success'
  if (status === 'upcoming') return 'info'
  return 'neutral'
}

function unitBadge(status: PmsUnitRow['status']) {
  if (status === 'occupied') return 'success'
  if (status === 'reserved') return 'warning'
  if (status === 'maintenance') return 'danger'
  return 'neutral'
}

function priorityBadge(p: PmsMaintenanceRow['priority']) {
  if (p === 'urgent') return 'danger'
  if (p === 'normal') return 'info'
  return 'neutral'
}

export default function PmsClient({
  initialData,
  initialTab,
}: {
  initialData: PmsInitialData
  initialTab?: string
}) {
  const router = useRouter()
  const safeTab: PmsTab = VALID_TABS.includes(initialTab as PmsTab)
    ? (initialTab as PmsTab)
    : 'owners'

  const [tab, setTab] = useState<PmsTab>(safeTab)
  const [owners, setOwners] = useState(initialData.owners)
  const [tenants, setTenants] = useState(initialData.tenants)
  const [units, setUnits] = useState(initialData.units)
  const [leases, setLeases] = useState(initialData.leases)
  const [maintenance, setMaintenance] = useState(initialData.maintenance)
  const [documents, setDocuments] = useState(initialData.documents)
  const propertyOptions = initialData.propertyOptions

  const [toast, setToast] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [uploadFile, setUploadFile] = useState<File | null>(null)

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3200)
  }

  const switchTab = (next: PmsTab) => {
    setTab(next)
    setError('')
    router.replace(`/zawa/admin/pms?tab=${next}`, { scroll: false })
  }

  const openCreate = () => {
    setEditingId(null)
    setError('')
    setUploadFile(null)
    const today = new Date().toISOString().slice(0, 10)
    if (tab === 'owners') setForm({ name: '', phone: '', email: '', notes: '' })
    else if (tab === 'tenants') setForm({ name: '', phone: '' })
    else if (tab === 'units')
      setForm({
        property: propertyOptions[0]?.id || '',
        label: '',
        floor: '',
        status: 'vacant',
        notes: '',
      })
    else if (tab === 'leases')
      setForm({
        property: propertyOptions[0]?.id || '',
        tenant: tenants[0]?.id || '',
        unit: '',
        startDate: today,
        endDate: '',
        rentAmount: '',
        rentCurrency: 'RWF',
        rentPeriod: 'monthly',
        depositAmount: '',
        notes: '',
      })
    else if (tab === 'maintenance')
      setForm({
        title: '',
        property: propertyOptions[0]?.id || '',
        unit: '',
        description: '',
        priority: 'normal',
        status: 'open',
        vendorName: '',
        cost: '',
        costCurrency: 'RWF',
      })
    else
      setForm({
        title: '',
        property: propertyOptions[0]?.id || '',
        lease: '',
        owner: '',
        tenant: '',
      })
    setModalOpen(true)
  }

  const openEdit = (row: any) => {
    setEditingId(row.id)
    setError('')
    setUploadFile(null)
    if (tab === 'owners')
      setForm({ name: row.name, phone: row.phone, email: row.email, notes: row.notes })
    else if (tab === 'tenants') setForm({ name: row.name, phone: row.phone })
    else if (tab === 'units')
      setForm({
        property: row.propertyId,
        label: row.label,
        floor: row.floor,
        status: row.status,
        notes: row.notes,
      })
    else if (tab === 'leases')
      setForm({
        property: row.propertyId,
        tenant: row.tenantId,
        unit: row.unitId,
        startDate: row.startDate ? row.startDate.slice(0, 10) : '',
        endDate: row.endDate ? row.endDate.slice(0, 10) : '',
        rentAmount: String(row.rentAmount || ''),
        rentCurrency: row.rentCurrency,
        rentPeriod: row.rentPeriod,
        depositAmount: row.depositAmount,
        notes: row.notes,
      })
    else if (tab === 'maintenance')
      setForm({
        title: row.title,
        property: row.propertyId,
        unit: row.unitId,
        description: row.description,
        priority: row.priority,
        status: row.status,
        vendorName: row.vendorName,
        cost: row.cost,
        costCurrency: row.costCurrency,
      })
    setModalOpen(true)
  }

  const lookupLabel = (list: OptionItem[], id: string) =>
    list.find((x) => x.id === id)?.label || ''

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (tab === 'documents') {
        if (!uploadFile) {
          setError('Choose a PDF, JPG, or PNG file to upload.')
          return
        }
        const fd = new FormData()
        fd.append('title', form.title || '')
        if (form.property) fd.append('property', form.property)
        if (form.lease) fd.append('lease', form.lease)
        if (form.owner) fd.append('owner', form.owner)
        if (form.tenant) fd.append('tenant', form.tenant)
        fd.append('file', uploadFile)
        const res = await fetch('/api/admin/pms/documents', {
          method: 'POST',
          credentials: 'include',
          body: fd,
        })
        const json = await res.json().catch(() => null)
        if (!res.ok) {
          setError(json?.error || 'Upload failed.')
          return
        }
        const d = json.item
        const parts: string[] = []
        if (d.property) parts.push(typeof d.property === 'object' ? d.property.title || d.property.reference : `Property #${d.property}`)
        if (d.owner) parts.push(typeof d.owner === 'object' ? d.owner.name : `Owner #${d.owner}`)
        if (d.tenant) parts.push(typeof d.tenant === 'object' ? d.tenant.name : `Tenant #${d.tenant}`)
        if (d.lease) parts.push(`Lease #${typeof d.lease === 'object' ? d.lease.id : d.lease}`)
        setDocuments((prev) => [
          {
            id: String(d.id),
            title: String(d.title || 'Document'),
            filename: String(d.filename || ''),
            mimeType: String(d.mimeType || ''),
            filesize: Number(d.filesize) || 0,
            linkedLabel: parts.join(' · ') || '—',
            createdAt: d.createdAt || new Date().toISOString(),
          },
          ...prev,
        ])
        setModalOpen(false)
        notify('Document uploaded.')
        return
      }

      const url = editingId ? `/api/admin/pms/${tab}/${editingId}` : `/api/admin/pms/${tab}`
      const method = editingId ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Could not save record.')
        return
      }
      const d = json.item
      const relId = (v: any) => (v && typeof v === 'object' ? String(v.id ?? '') : v ? String(v) : '')

      if (tab === 'owners') {
        const mapped: PmsOwnerRow = {
          id: String(d.id),
          name: String(d.name || ''),
          phone: String(d.phone || ''),
          email: String(d.email || ''),
          notes: String(d.notes || ''),
        }
        setOwners((prev) =>
          editingId ? prev.map((x) => (x.id === editingId ? mapped : x)) : [mapped, ...prev]
        )
      } else if (tab === 'tenants') {
        const mapped: PmsTenantRow = {
          id: String(d.id),
          name: String(d.name || ''),
          phone: String(d.phone || ''),
        }
        setTenants((prev) =>
          editingId ? prev.map((x) => (x.id === editingId ? mapped : x)) : [mapped, ...prev]
        )
      } else if (tab === 'units') {
        const propId = relId(d.property)
        const mapped: PmsUnitRow = {
          id: String(d.id),
          propertyId: propId,
          propertyLabel:
            (typeof d.property === 'object' && (d.property?.title || d.property?.reference)) ||
            lookupLabel(propertyOptions, propId) ||
            'Property',
          label: String(d.label || ''),
          floor: String(d.floor || ''),
          status: d.status || 'vacant',
          notes: String(d.notes || ''),
        }
        setUnits((prev) =>
          editingId ? prev.map((x) => (x.id === editingId ? mapped : x)) : [mapped, ...prev]
        )
      } else if (tab === 'leases') {
        const propId = relId(d.property)
        const tId = relId(d.tenant)
        const uId = relId(d.unit)
        const mapped: PmsLeaseRow = {
          id: String(d.id),
          propertyId: propId,
          propertyLabel:
            (typeof d.property === 'object' && (d.property?.title || d.property?.reference)) ||
            lookupLabel(propertyOptions, propId) ||
            'Property',
          tenantId: tId,
          tenantName:
            (typeof d.tenant === 'object' && d.tenant?.name) ||
            tenants.find((t) => t.id === tId)?.name ||
            'Tenant',
          unitId: uId,
          unitLabel:
            (typeof d.unit === 'object' && d.unit?.label) ||
            units.find((u) => u.id === uId)?.label ||
            '',
          startDate: String(d.startDate || ''),
          endDate: String(d.endDate || ''),
          rentAmount: Number(d.rentAmount) || 0,
          rentCurrency: d.rentCurrency === 'USD' ? 'USD' : 'RWF',
          rentPeriod: d.rentPeriod === 'yearly' ? 'yearly' : 'monthly',
          depositAmount:
            d.depositAmount !== null && d.depositAmount !== undefined
              ? String(d.depositAmount)
              : '',
          status: d.status || 'upcoming',
          notes: String(d.notes || ''),
        }
        setLeases((prev) =>
          editingId ? prev.map((x) => (x.id === editingId ? mapped : x)) : [mapped, ...prev]
        )
      } else if (tab === 'maintenance') {
        const propId = relId(d.property)
        const uId = relId(d.unit)
        const mapped: PmsMaintenanceRow = {
          id: String(d.id),
          title: String(d.title || ''),
          propertyId: propId,
          propertyLabel:
            (typeof d.property === 'object' && (d.property?.title || d.property?.reference)) ||
            lookupLabel(propertyOptions, propId) ||
            'Property',
          unitId: uId,
          unitLabel:
            (typeof d.unit === 'object' && d.unit?.label) ||
            units.find((u) => u.id === uId)?.label ||
            '',
          description: String(d.description || ''),
          priority: d.priority || 'normal',
          status: d.status || 'open',
          vendorName: String(d.vendorName || ''),
          cost: d.cost !== null && d.cost !== undefined ? String(d.cost) : '',
          costCurrency: d.costCurrency === 'USD' ? 'USD' : 'RWF',
        }
        setMaintenance((prev) =>
          editingId ? prev.map((x) => (x.id === editingId ? mapped : x)) : [mapped, ...prev]
        )
      }

      setModalOpen(false)
      notify(editingId ? 'Updated.' : 'Saved.')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const updateMaintenanceStatus = async (
    row: PmsMaintenanceRow,
    status: PmsMaintenanceRow['status']
  ) => {
    setBusyId(row.id)
    try {
      const res = await fetch(`/api/admin/pms/maintenance/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ quickStatusOnly: true, status }),
      })
      if (res.ok) {
        setMaintenance((prev) => prev.map((m) => (m.id === row.id ? { ...m, status } : m)))
        notify('Repair status updated.')
      }
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (entity: PmsTab, id: string, label: string) => {
    if (!window.confirm(`Delete "${label}"?`)) return
    setBusyId(id)
    try {
      const res = await fetch(`/api/admin/pms/${entity}/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!res.ok) {
        const json = await res.json().catch(() => null)
        setError(json?.error || 'Could not delete record.')
        return
      }
      if (entity === 'owners') setOwners((prev) => prev.filter((x) => x.id !== id))
      else if (entity === 'tenants') setTenants((prev) => prev.filter((x) => x.id !== id))
      else if (entity === 'units') setUnits((prev) => prev.filter((x) => x.id !== id))
      else if (entity === 'leases') setLeases((prev) => prev.filter((x) => x.id !== id))
      else if (entity === 'maintenance') setMaintenance((prev) => prev.filter((x) => x.id !== id))
      else setDocuments((prev) => prev.filter((x) => x.id !== id))
      notify('Deleted.')
    } finally {
      setBusyId(null)
    }
  }

  const addButtonLabel: Record<PmsTab, string> = {
    owners: 'Add owner',
    tenants: 'Add tenant',
    units: 'Add unit',
    leases: 'Add lease',
    maintenance: 'Log repair',
    documents: 'Upload document',
  }

  const modalTitle: Record<PmsTab, string> = {
    owners: editingId ? 'Edit owner' : 'Add property owner',
    tenants: editingId ? 'Edit tenant' : 'Add tenant',
    units: editingId ? 'Edit unit' : 'Add unit',
    leases: editingId ? 'Edit lease' : 'Add lease',
    maintenance: editingId ? 'Edit repair' : 'Log repair',
    documents: 'Upload private document',
  }

  const tabs: Array<{ key: PmsTab; label: string; count: number; Icon: React.ComponentType<any> }> =
    [
      { key: 'owners', label: 'Owners', count: owners.length, Icon: UserCheck },
      { key: 'tenants', label: 'Tenants', count: tenants.length, Icon: Users },
      { key: 'units', label: 'Units', count: units.length, Icon: Layers },
      { key: 'leases', label: 'Leases', count: leases.length, Icon: KeyRound },
      { key: 'maintenance', label: 'Maintenance', count: maintenance.length, Icon: Wrench },
      { key: 'documents', label: 'Documents', count: documents.length, Icon: FileText },
    ]

  const unitsForSelectedProperty = form.property
    ? units.filter((u) => u.propertyId === form.property)
    : units

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Property Management</h1>
          <p className="zawa-admin-subtitle">
            Owners, tenants, units, leases, repairs, and private documents
          </p>
        </div>
        <div className="zawa-admin-head__right">
          {toast && (
            <div role="status" className="zawa-admin-toast">
              {toast}
            </div>
          )}
          <Link href="/zawa/admin/reports" className="zawa-btn-outline">
            <Building2 size={14} strokeWidth={1.75} />
            <span>Owner Reports</span>
          </Link>
          <button type="button" className="zawa-admin-primary-btn" onClick={openCreate}>
            {tab === 'documents' ? <Upload size={14} /> : <Plus size={15} strokeWidth={2} />}
            <span>{addButtonLabel[tab]}</span>
          </button>
        </div>
      </div>

      {error && !modalOpen && <div className="zawa-alert zawa-alert--danger">{error}</div>}

      <div className="zawa-tabs" role="tablist" aria-label="Property management sections">
        {tabs.map(({ key, label, count, Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={`zawa-tab${tab === key ? ' is-active' : ''}`}
            onClick={() => switchTab(key)}
          >
            <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>{label}</span>
            <span className="zawa-tab__count">{count}</span>
          </button>
        ))}
      </div>

      {/* OWNERS */}
      {tab === 'owners' && (
        <div className="zawa-card">
          <div className="zawa-table-wrap">
            <table className="zawa-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {owners.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="zawa-table__empty">
                      No property owners added yet.
                    </td>
                  </tr>
                ) : (
                  owners.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <div className="zawa-row-title">{row.name}</div>
                        {row.notes && <div className="zawa-row-meta zawa-truncate">{row.notes}</div>}
                      </td>
                      <td>{row.phone}</td>
                      <td>{row.email || '—'}</td>
                      <td>
                        <div className="zawa-actions">
                          <Link
                            href="/zawa/admin/reports"
                            className="zawa-btn-secondary zawa-btn-sm"
                          >
                            PDF report
                          </Link>
                          <button
                            type="button"
                            className="zawa-icon-btn"
                            title={`Edit ${row.name}`}
                            onClick={() => openEdit(row)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="zawa-icon-btn zawa-icon-btn--danger"
                            title={`Delete ${row.name}`}
                            disabled={busyId === row.id}
                            onClick={() => remove('owners', row.id, row.name)}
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

      {/* TENANTS (Name & Phone only) */}
      {tab === 'tenants' && (
        <div className="zawa-card">
          <div className="zawa-table-wrap">
            <table className="zawa-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tenants.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="zawa-table__empty">
                      No tenants added yet.
                    </td>
                  </tr>
                ) : (
                  tenants.map((row) => (
                    <tr key={row.id}>
                      <td className="zawa-row-title">{row.name}</td>
                      <td>{row.phone}</td>
                      <td>
                        <div className="zawa-actions">
                          <button
                            type="button"
                            className="zawa-icon-btn"
                            title={`Edit ${row.name}`}
                            onClick={() => openEdit(row)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="zawa-icon-btn zawa-icon-btn--danger"
                            title={`Delete ${row.name}`}
                            disabled={busyId === row.id}
                            onClick={() => remove('tenants', row.id, row.name)}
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

      {/* UNITS */}
      {tab === 'units' && (
        <div className="zawa-card">
          <div className="zawa-table-wrap">
            <table className="zawa-table">
              <thead>
                <tr>
                  <th>Unit</th>
                  <th>Property</th>
                  <th>Floor</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {units.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="zawa-table__empty">
                      No units added yet.
                    </td>
                  </tr>
                ) : (
                  units.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <div className="zawa-row-title">{row.label}</div>
                        {row.notes && <div className="zawa-row-meta zawa-truncate">{row.notes}</div>}
                      </td>
                      <td>{row.propertyLabel}</td>
                      <td>{row.floor || '—'}</td>
                      <td>
                        <span className={`zawa-pill zawa-pill--${unitBadge(row.status)}`}>
                          {row.status}
                        </span>
                      </td>
                      <td>
                        <div className="zawa-actions">
                          <button
                            type="button"
                            className="zawa-icon-btn"
                            title={`Edit ${row.label}`}
                            onClick={() => openEdit(row)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="zawa-icon-btn zawa-icon-btn--danger"
                            title={`Delete ${row.label}`}
                            disabled={busyId === row.id}
                            onClick={() => remove('units', row.id, row.label)}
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

      {/* LEASES */}
      {tab === 'leases' && (
        <div className="zawa-card">
          <div className="zawa-table-wrap">
            <table className="zawa-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Tenant</th>
                  <th>Dates</th>
                  <th>Rent</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leases.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="zawa-table__empty">
                      No leases added yet.
                    </td>
                  </tr>
                ) : (
                  leases.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <div className="zawa-row-title">{row.propertyLabel}</div>
                        {row.unitLabel && <div className="zawa-row-meta">Unit: {row.unitLabel}</div>}
                      </td>
                      <td>{row.tenantName}</td>
                      <td style={{ whiteSpace: 'nowrap', fontSize: 12.5, color: '#52626D' }}>
                        {formatDate(row.startDate)} → {formatDate(row.endDate)}
                      </td>
                      <td className="zawa-price-cell">
                        {row.rentAmount.toLocaleString()} {row.rentCurrency}
                        <span style={{ fontWeight: 400, color: '#52626D', fontSize: 12 }}>
                          /{row.rentPeriod === 'yearly' ? 'yr' : 'mo'}
                        </span>
                      </td>
                      <td>
                        <span className={`zawa-pill zawa-pill--${leaseBadge(row.status)}`}>
                          {row.status}
                        </span>
                      </td>
                      <td>
                        <div className="zawa-actions">
                          <button
                            type="button"
                            className="zawa-icon-btn"
                            title="Edit lease"
                            onClick={() => openEdit(row)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="zawa-icon-btn zawa-icon-btn--danger"
                            title="Delete lease"
                            disabled={busyId === row.id}
                            onClick={() =>
                              remove('leases', row.id, `${row.propertyLabel} (${row.tenantName})`)
                            }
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

      {/* MAINTENANCE */}
      {tab === 'maintenance' && (
        <div className="zawa-card">
          <div className="zawa-table-wrap">
            <table className="zawa-table">
              <thead>
                <tr>
                  <th>Issue</th>
                  <th>Property</th>
                  <th>Priority</th>
                  <th>Cost</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {maintenance.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="zawa-table__empty">
                      No maintenance requests yet.
                    </td>
                  </tr>
                ) : (
                  maintenance.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <div className="zawa-row-title">{row.title}</div>
                        {row.vendorName && (
                          <div className="zawa-row-meta">Vendor: {row.vendorName}</div>
                        )}
                      </td>
                      <td>
                        {row.propertyLabel}
                        {row.unitLabel ? ` · ${row.unitLabel}` : ''}
                      </td>
                      <td>
                        <span className={`zawa-pill zawa-pill--${priorityBadge(row.priority)}`}>
                          {row.priority}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {row.cost && Number(row.cost) > 0
                          ? `${Number(row.cost).toLocaleString()} ${row.costCurrency}`
                          : '—'}
                      </td>
                      <td>
                        <select
                          className="zawa-select zawa-select--inline"
                          value={row.status}
                          disabled={busyId === row.id}
                          onChange={(e) =>
                            updateMaintenanceStatus(
                              row,
                              e.target.value as PmsMaintenanceRow['status']
                            )
                          }
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                      </td>
                      <td>
                        <div className="zawa-actions">
                          <button
                            type="button"
                            className="zawa-icon-btn"
                            title={`Edit ${row.title}`}
                            onClick={() => openEdit(row)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="zawa-icon-btn zawa-icon-btn--danger"
                            title={`Delete ${row.title}`}
                            disabled={busyId === row.id}
                            onClick={() => remove('maintenance', row.id, row.title)}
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

      {/* DOCUMENTS */}
      {tab === 'documents' && (
        <div className="zawa-card">
          <div className="zawa-table-wrap">
            <table className="zawa-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Linked To</th>
                  <th>Size</th>
                  <th>Uploaded</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="zawa-table__empty">
                      No private documents uploaded yet.
                    </td>
                  </tr>
                ) : (
                  documents.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <div className="zawa-row-title">{row.title}</div>
                        <div className="zawa-row-meta">{row.filename}</div>
                      </td>
                      <td>{row.linkedLabel}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatBytes(row.filesize)}</td>
                      <td style={{ whiteSpace: 'nowrap', color: '#52626D', fontSize: 12.5 }}>
                        {formatDate(row.createdAt)}
                      </td>
                      <td>
                        <div className="zawa-actions">
                          <a
                            href={`/api/private-media/${row.id}?collection=documents`}
                            className="zawa-icon-btn"
                            title={`Download ${row.title}`}
                          >
                            <Download size={14} />
                          </a>
                          <button
                            type="button"
                            className="zawa-icon-btn zawa-icon-btn--danger"
                            title={`Delete ${row.title}`}
                            disabled={busyId === row.id}
                            onClick={() => remove('documents', row.id, row.title)}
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

      {/* Shared Create/Edit Modal */}
      {modalOpen && (
        <div
          className="cr-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div className="cr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cr-modal__head">
              <h2 className="cr-modal__title">{modalTitle[tab]}</h2>
              <button
                type="button"
                className="zawa-icon-btn"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={submitForm}>
              <div className="cr-modal__body">
                {error && <div className="zawa-alert zawa-alert--danger">{error}</div>}

                {tab === 'owners' && (
                  <>
                    <div className="zawa-field">
                      <label className="zawa-label" htmlFor="pms-owner-name">
                        Full Name *
                      </label>
                      <input
                        id="pms-owner-name"
                        className="zawa-input"
                        value={form.name || ''}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="zawa-field">
                      <label className="zawa-label" htmlFor="pms-owner-phone">
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="pms-owner-phone"
                        className="zawa-input"
                        value={form.phone || ''}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        required
                      />
                    </div>
                    <div className="zawa-field">
                      <label className="zawa-label" htmlFor="pms-owner-email">
                        Email (for PDF reports)
                      </label>
                      <input
                        id="pms-owner-email"
                        type="email"
                        className="zawa-input"
                        value={form.email || ''}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                    <div className="zawa-field" style={{ marginBottom: 0 }}>
                      <label className="zawa-label" htmlFor="pms-owner-notes">
                        Notes
                      </label>
                      <textarea
                        id="pms-owner-notes"
                        className="zawa-textarea"
                        value={form.notes || ''}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {tab === 'tenants' && (
                  <>
                    <div className="zawa-field">
                      <label className="zawa-label" htmlFor="pms-tenant-name">
                        Full Name *
                      </label>
                      <input
                        id="pms-tenant-name"
                        className="zawa-input"
                        value={form.name || ''}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="zawa-field" style={{ marginBottom: 0 }}>
                      <label className="zawa-label" htmlFor="pms-tenant-phone">
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="pms-tenant-phone"
                        className="zawa-input"
                        value={form.phone || ''}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        required
                      />
                    </div>
                  </>
                )}

                {tab === 'units' && (
                  <>
                    <div className="zawa-field">
                      <label className="zawa-label" htmlFor="pms-unit-prop">
                        Property *
                      </label>
                      <select
                        id="pms-unit-prop"
                        className="zawa-select"
                        value={form.property || ''}
                        onChange={(e) => setForm({ ...form, property: e.target.value })}
                        required
                      >
                        <option value="">Select property...</option>
                        {propertyOptions.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="zawa-grid zawa-grid--12">
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-unit-label">
                          Unit Name *
                        </label>
                        <input
                          id="pms-unit-label"
                          className="zawa-input"
                          placeholder="e.g. Apt 2B"
                          value={form.label || ''}
                          onChange={(e) => setForm({ ...form, label: e.target.value })}
                          required
                        />
                      </div>
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-unit-floor">
                          Floor
                        </label>
                        <input
                          id="pms-unit-floor"
                          className="zawa-input"
                          value={form.floor || ''}
                          onChange={(e) => setForm({ ...form, floor: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="zawa-field">
                      <label className="zawa-label" htmlFor="pms-unit-status">
                        Status
                      </label>
                      <select
                        id="pms-unit-status"
                        className="zawa-select"
                        value={form.status || 'vacant'}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                      >
                        <option value="vacant">Vacant</option>
                        <option value="occupied">Occupied</option>
                        <option value="reserved">Reserved</option>
                        <option value="maintenance">Maintenance</option>
                      </select>
                    </div>
                    <div className="zawa-field" style={{ marginBottom: 0 }}>
                      <label className="zawa-label" htmlFor="pms-unit-notes">
                        Notes
                      </label>
                      <textarea
                        id="pms-unit-notes"
                        className="zawa-textarea"
                        value={form.notes || ''}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {tab === 'leases' && (
                  <>
                    <div className="zawa-field">
                      <label className="zawa-label" htmlFor="pms-lease-prop">
                        Property *
                      </label>
                      <select
                        id="pms-lease-prop"
                        className="zawa-select"
                        value={form.property || ''}
                        onChange={(e) => setForm({ ...form, property: e.target.value, unit: '' })}
                        required
                      >
                        <option value="">Select property...</option>
                        {propertyOptions.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="zawa-grid zawa-grid--12">
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-lease-tenant">
                          Tenant *
                        </label>
                        <select
                          id="pms-lease-tenant"
                          className="zawa-select"
                          value={form.tenant || ''}
                          onChange={(e) => setForm({ ...form, tenant: e.target.value })}
                          required
                        >
                          <option value="">Select tenant...</option>
                          {tenants.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name} ({t.phone})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-lease-unit">
                          Unit (optional)
                        </label>
                        <select
                          id="pms-lease-unit"
                          className="zawa-select"
                          value={form.unit || ''}
                          onChange={(e) => setForm({ ...form, unit: e.target.value })}
                        >
                          <option value="">Whole property</option>
                          {unitsForSelectedProperty.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="zawa-grid zawa-grid--12">
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-lease-start">
                          Start Date *
                        </label>
                        <input
                          id="pms-lease-start"
                          type="date"
                          className="zawa-input"
                          value={form.startDate || ''}
                          onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                          required
                        />
                      </div>
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-lease-end">
                          End Date *
                        </label>
                        <input
                          id="pms-lease-end"
                          type="date"
                          className="zawa-input"
                          value={form.endDate || ''}
                          onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div className="zawa-grid zawa-grid--12">
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-lease-rent">
                          Rent Amount *
                        </label>
                        <div className="zawa-inline-group">
                          <input
                            id="pms-lease-rent"
                            type="number"
                            min={1}
                            className="zawa-input"
                            value={form.rentAmount || ''}
                            onChange={(e) => setForm({ ...form, rentAmount: e.target.value })}
                            required
                          />
                          <select
                            className="zawa-select zawa-select--compact"
                            value={form.rentCurrency || 'RWF'}
                            onChange={(e) => setForm({ ...form, rentCurrency: e.target.value })}
                          >
                            <option value="RWF">RWF</option>
                            <option value="USD">USD</option>
                          </select>
                        </div>
                      </div>
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-lease-period">
                          Paid Every
                        </label>
                        <select
                          id="pms-lease-period"
                          className="zawa-select"
                          value={form.rentPeriod || 'monthly'}
                          onChange={(e) => setForm({ ...form, rentPeriod: e.target.value })}
                        >
                          <option value="monthly">Month</option>
                          <option value="yearly">Year</option>
                        </select>
                      </div>
                    </div>
                    <div className="zawa-field">
                      <label className="zawa-label" htmlFor="pms-lease-dep">
                        Security Deposit (optional)
                      </label>
                      <input
                        id="pms-lease-dep"
                        type="number"
                        min={0}
                        className="zawa-input"
                        value={form.depositAmount || ''}
                        onChange={(e) => setForm({ ...form, depositAmount: e.target.value })}
                      />
                    </div>
                    <div className="zawa-field" style={{ marginBottom: 0 }}>
                      <label className="zawa-label" htmlFor="pms-lease-notes">
                        Notes
                      </label>
                      <textarea
                        id="pms-lease-notes"
                        className="zawa-textarea"
                        value={form.notes || ''}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {tab === 'maintenance' && (
                  <>
                    <div className="zawa-field">
                      <label className="zawa-label" htmlFor="pms-maint-title">
                        What needs fixing? *
                      </label>
                      <input
                        id="pms-maint-title"
                        className="zawa-input"
                        value={form.title || ''}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        required
                      />
                    </div>
                    <div className="zawa-grid zawa-grid--12">
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-maint-prop">
                          Property *
                        </label>
                        <select
                          id="pms-maint-prop"
                          className="zawa-select"
                          value={form.property || ''}
                          onChange={(e) => setForm({ ...form, property: e.target.value, unit: '' })}
                          required
                        >
                          <option value="">Select property...</option>
                          {propertyOptions.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-maint-unit">
                          Unit (optional)
                        </label>
                        <select
                          id="pms-maint-unit"
                          className="zawa-select"
                          value={form.unit || ''}
                          onChange={(e) => setForm({ ...form, unit: e.target.value })}
                        >
                          <option value="">General</option>
                          {unitsForSelectedProperty.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="zawa-grid zawa-grid--12">
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-maint-prio">
                          Urgency
                        </label>
                        <select
                          id="pms-maint-prio"
                          className="zawa-select"
                          value={form.priority || 'normal'}
                          onChange={(e) => setForm({ ...form, priority: e.target.value })}
                        >
                          <option value="low">Low</option>
                          <option value="normal">Normal</option>
                          <option value="urgent">Urgent</option>
                        </select>
                      </div>
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-maint-status">
                          Status
                        </label>
                        <select
                          id="pms-maint-status"
                          className="zawa-select"
                          value={form.status || 'open'}
                          onChange={(e) => setForm({ ...form, status: e.target.value })}
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                      </div>
                    </div>
                    <div className="zawa-grid zawa-grid--12">
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-maint-vendor">
                          Technician / Vendor
                        </label>
                        <input
                          id="pms-maint-vendor"
                          className="zawa-input"
                          value={form.vendorName || ''}
                          onChange={(e) => setForm({ ...form, vendorName: e.target.value })}
                        />
                      </div>
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-maint-cost">
                          Cost (optional)
                        </label>
                        <div className="zawa-inline-group">
                          <input
                            id="pms-maint-cost"
                            type="number"
                            min={0}
                            className="zawa-input"
                            value={form.cost || ''}
                            onChange={(e) => setForm({ ...form, cost: e.target.value })}
                          />
                          <select
                            className="zawa-select zawa-select--compact"
                            value={form.costCurrency || 'RWF'}
                            onChange={(e) => setForm({ ...form, costCurrency: e.target.value })}
                          >
                            <option value="RWF">RWF</option>
                            <option value="USD">USD</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="zawa-field" style={{ marginBottom: 0 }}>
                      <label className="zawa-label" htmlFor="pms-maint-desc">
                        Details
                      </label>
                      <textarea
                        id="pms-maint-desc"
                        className="zawa-textarea"
                        value={form.description || ''}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {tab === 'documents' && (
                  <>
                    <div className="zawa-field">
                      <label className="zawa-label" htmlFor="pms-doc-title">
                        Document Name *
                      </label>
                      <input
                        id="pms-doc-title"
                        className="zawa-input"
                        placeholder="e.g. Signed Lease Agreement"
                        value={form.title || ''}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        required
                      />
                    </div>
                    <div className="zawa-field">
                      <label className="zawa-label" htmlFor="pms-doc-file">
                        File (PDF, JPG, PNG · max 10 MB) *
                      </label>
                      <input
                        id="pms-doc-file"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                        className="zawa-input"
                        onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                        required
                      />
                    </div>
                    <div className="zawa-grid zawa-grid--12">
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-doc-prop">
                          Property
                        </label>
                        <select
                          id="pms-doc-prop"
                          className="zawa-select"
                          value={form.property || ''}
                          onChange={(e) => setForm({ ...form, property: e.target.value })}
                        >
                          <option value="">None</option>
                          {propertyOptions.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="zawa-col-6 zawa-field">
                        <label className="zawa-label" htmlFor="pms-doc-owner">
                          Owner
                        </label>
                        <select
                          id="pms-doc-owner"
                          className="zawa-select"
                          value={form.owner || ''}
                          onChange={(e) => setForm({ ...form, owner: e.target.value })}
                        >
                          <option value="">None</option>
                          {owners.map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="zawa-col-6 zawa-field" style={{ marginBottom: 0 }}>
                        <label className="zawa-label" htmlFor="pms-doc-tenant">
                          Tenant
                        </label>
                        <select
                          id="pms-doc-tenant"
                          className="zawa-select"
                          value={form.tenant || ''}
                          onChange={(e) => setForm({ ...form, tenant: e.target.value })}
                        >
                          <option value="">None</option>
                          {tenants.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="zawa-col-6 zawa-field" style={{ marginBottom: 0 }}>
                        <label className="zawa-label" htmlFor="pms-doc-lease">
                          Lease
                        </label>
                        <select
                          id="pms-doc-lease"
                          className="zawa-select"
                          value={form.lease || ''}
                          onChange={(e) => setForm({ ...form, lease: e.target.value })}
                        >
                          <option value="">None</option>
                          {leases.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.propertyLabel} · {l.tenantName}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="cr-modal__foot">
                <button
                  type="button"
                  className="zawa-btn-secondary"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="zawa-admin-primary-btn" disabled={saving}>
                  {saving ? 'Saving...' : tab === 'documents' ? 'Upload' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
