import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import PmsClient, { type PmsInitialData } from '@/components/control-room/PmsClient'

export const dynamic = 'force-dynamic'

function relId(v: any): string {
  return v && typeof v === 'object' ? String(v.id ?? '') : v ? String(v) : ''
}

function propLabel(v: any): string {
  if (!v) return '—'
  if (typeof v === 'object') {
    const t = typeof v.title === 'string' ? v.title : ''
    return t || v.reference || `Property #${v.id}`
  }
  return `Property #${v}`
}

export default async function ControlRoomPmsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const { payload } = await requireControlRoomUser()
  const sp = await searchParams

  const [propsRes, ownersRes, tenantsRes, unitsRes, leasesRes, maintRes, docsRes] =
    await Promise.all([
      payload.find({
        collection: 'properties',
        locale: 'en',
        sort: '-updatedAt',
        limit: 200,
        depth: 0,
        select: { title: true, reference: true },
        overrideAccess: true,
      }),
      payload.find({
        collection: 'owners',
        sort: 'name',
        limit: 200,
        depth: 0,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'tenants',
        sort: 'name',
        limit: 200,
        depth: 0,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'units',
        sort: 'label',
        limit: 300,
        depth: 1,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'leases',
        sort: '-startDate',
        limit: 200,
        depth: 1,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'maintenance',
        sort: '-openedAt',
        limit: 200,
        depth: 1,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'documents',
        sort: '-createdAt',
        limit: 200,
        depth: 1,
        overrideAccess: true,
      }),
    ])

  const data: PmsInitialData = {
    propertyOptions: propsRes.docs.map((p: any) => ({
      id: String(p.id),
      label: `${p.reference ? `${p.reference} · ` : ''}${typeof p.title === 'string' && p.title ? p.title : 'Untitled'}`,
    })),
    owners: ownersRes.docs.map((o: any) => ({
      id: String(o.id),
      name: String(o.name || ''),
      phone: String(o.phone || ''),
      email: String(o.email || ''),
      notes: String(o.notes || ''),
    })),
    tenants: tenantsRes.docs.map((t: any) => ({
      id: String(t.id),
      name: String(t.name || ''),
      phone: String(t.phone || ''),
    })),
    units: unitsRes.docs.map((u: any) => ({
      id: String(u.id),
      propertyId: relId(u.property),
      propertyLabel: propLabel(u.property),
      label: String(u.label || ''),
      floor: String(u.floor || ''),
      status: u.status || 'vacant',
      notes: String(u.notes || ''),
    })),
    leases: leasesRes.docs.map((l: any) => ({
      id: String(l.id),
      propertyId: relId(l.property),
      propertyLabel: propLabel(l.property),
      tenantId: relId(l.tenant),
      tenantName:
        l.tenant && typeof l.tenant === 'object' ? String(l.tenant.name || 'Tenant') : 'Tenant',
      unitId: relId(l.unit),
      unitLabel: l.unit && typeof l.unit === 'object' ? String(l.unit.label || '') : '',
      startDate: String(l.startDate || ''),
      endDate: String(l.endDate || ''),
      rentAmount: Number(l.rentAmount) || 0,
      rentCurrency: l.rentCurrency === 'USD' ? 'USD' : 'RWF',
      rentPeriod: l.rentPeriod === 'yearly' ? 'yearly' : 'monthly',
      depositAmount:
        l.depositAmount !== null && l.depositAmount !== undefined ? String(l.depositAmount) : '',
      status: l.status || 'upcoming',
      notes: String(l.notes || ''),
    })),
    maintenance: maintRes.docs.map((m: any) => ({
      id: String(m.id),
      title: String(m.title || ''),
      propertyId: relId(m.property),
      propertyLabel: propLabel(m.property),
      unitId: relId(m.unit),
      unitLabel: m.unit && typeof m.unit === 'object' ? String(m.unit.label || '') : '',
      description: String(m.description || ''),
      priority: m.priority || 'normal',
      status: m.status || 'open',
      vendorName: String(m.vendorName || ''),
      cost: m.cost !== null && m.cost !== undefined ? String(m.cost) : '',
      costCurrency: m.costCurrency === 'USD' ? 'USD' : 'RWF',
    })),
    documents: docsRes.docs.map((d: any) => {
      const parts: string[] = []
      if (d.property) parts.push(propLabel(d.property))
      if (d.owner) parts.push(typeof d.owner === 'object' ? String(d.owner.name || 'Owner') : `Owner #${d.owner}`)
      if (d.tenant) parts.push(typeof d.tenant === 'object' ? String(d.tenant.name || 'Tenant') : `Tenant #${d.tenant}`)
      if (d.lease) parts.push(`Lease #${relId(d.lease)}`)
      return {
        id: String(d.id),
        title: String(d.title || 'Document'),
        filename: String(d.filename || ''),
        mimeType: String(d.mimeType || ''),
        filesize: Number(d.filesize) || 0,
        linkedLabel: parts.join(' · ') || '—',
        createdAt: String(d.createdAt || ''),
      }
    }),
  }

  return <PmsClient initialData={data} initialTab={sp?.tab} />
}
