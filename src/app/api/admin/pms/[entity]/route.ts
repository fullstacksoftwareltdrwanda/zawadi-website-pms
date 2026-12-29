import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

const ALLOWED_ENTITIES = ['owners', 'tenants', 'units', 'leases', 'maintenance', 'documents'] as const
type PmsEntity = (typeof ALLOWED_ENTITIES)[number]

const MAX_DOC_BYTES = 10 * 1024 * 1024
const ALLOWED_DOC_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png'])

function toId(val: unknown): number | string | undefined {
  if (val === null || val === undefined || val === '') return undefined
  const s = String(val).trim()
  if (!s) return undefined
  return /^\d+$/.test(s) ? Number(s) : s
}

function cleanStr(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function toNum(val: unknown): number | undefined {
  if (val === null || val === undefined || val === '') return undefined
  const n = Number(val)
  return Number.isFinite(n) ? n : undefined
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ entity: string }> }
) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  const { entity } = await context.params
  if (!(ALLOWED_ENTITIES as readonly string[]).includes(entity)) {
    return NextResponse.json({ error: 'Unknown PMS entity.' }, { status: 404 })
  }

  try {
    const col = entity as PmsEntity

    if (col === 'documents') {
      const formData = await req.formData()
      const file = formData.get('file')
      const title = cleanStr(formData.get('title'))
      const property = toId(formData.get('property'))
      const lease = toId(formData.get('lease'))
      const owner = toId(formData.get('owner'))
      const tenant = toId(formData.get('tenant'))

      if (!title) {
        return NextResponse.json({ error: 'Document name is required.' }, { status: 400 })
      }
      if (!property && !lease && !owner && !tenant) {
        return NextResponse.json(
          { error: 'Link the document to at least one property, lease, owner, or tenant.' },
          { status: 400 }
        )
      }
      if (!file || !(file instanceof File) || file.size === 0) {
        return NextResponse.json({ error: 'Choose a PDF, JPG, or PNG file to upload.' }, { status: 400 })
      }
      if (file.size > MAX_DOC_BYTES) {
        return NextResponse.json({ error: 'File exceeds the 10 MB limit.' }, { status: 400 })
      }
      if (!ALLOWED_DOC_MIMES.has(file.type)) {
        return NextResponse.json(
          { error: 'Only PDF, JPG, and PNG documents are allowed.' },
          { status: 400 }
        )
      }

      const buffer = Buffer.from(await file.arrayBuffer())
      const created = await auth.payload.create({
        collection: 'documents',
        user: auth.user,
        overrideAccess: true,
        depth: 1,
        data: {
          title,
          ...(property ? { property } : {}),
          ...(lease ? { lease } : {}),
          ...(owner ? { owner } : {}),
          ...(tenant ? { tenant } : {}),
        } as any,
        file: {
          data: buffer,
          mimetype: file.type,
          name: file.name || 'document',
          size: buffer.length,
        },
      })

      return NextResponse.json({ item: created }, { status: 201 })
    }

    const body = await req.json()
    let data: Record<string, any> = {}

    if (col === 'owners') {
      const name = cleanStr(body.name)
      const phone = cleanStr(body.phone)
      if (!name || !phone) {
        return NextResponse.json({ error: 'Owner name and phone are required.' }, { status: 400 })
      }
      data = {
        name,
        phone,
        email: cleanStr(body.email) || undefined,
        notes: cleanStr(body.notes) || undefined,
      }
    } else if (col === 'tenants') {
      // Strict business rule: tenants capture name and phone only
      const name = cleanStr(body.name)
      const phone = cleanStr(body.phone)
      if (!name || !phone) {
        return NextResponse.json({ error: 'Tenant name and phone are required.' }, { status: 400 })
      }
      data = { name, phone }
    } else if (col === 'units') {
      const property = toId(body.property)
      const label = cleanStr(body.label)
      if (!property || !label) {
        return NextResponse.json({ error: 'Property and unit name are required.' }, { status: 400 })
      }
      const status = ['vacant', 'occupied', 'reserved', 'maintenance'].includes(body.status)
        ? body.status
        : 'vacant'
      data = {
        property,
        label,
        floor: cleanStr(body.floor) || undefined,
        status,
        notes: cleanStr(body.notes) || undefined,
      }
    } else if (col === 'leases') {
      const property = toId(body.property)
      const tenant = toId(body.tenant)
      const startDate = cleanStr(body.startDate)
      const endDate = cleanStr(body.endDate)
      const rentAmount = toNum(body.rentAmount)
      if (!property || !tenant || !startDate || !endDate || !rentAmount || rentAmount <= 0) {
        return NextResponse.json(
          { error: 'Property, tenant, start date, end date, and positive rent amount are required.' },
          { status: 400 }
        )
      }
      data = {
        property,
        tenant,
        unit: toId(body.unit),
        startDate,
        endDate,
        rentAmount,
        rentCurrency: body.rentCurrency === 'USD' ? 'USD' : 'RWF',
        rentPeriod: body.rentPeriod === 'yearly' ? 'yearly' : 'monthly',
        depositAmount: toNum(body.depositAmount),
        notes: cleanStr(body.notes) || undefined,
      }
    } else if (col === 'maintenance') {
      const title = cleanStr(body.title)
      const property = toId(body.property)
      if (!title || !property) {
        return NextResponse.json({ error: 'Repair title and property are required.' }, { status: 400 })
      }
      data = {
        title,
        property,
        unit: toId(body.unit),
        description: cleanStr(body.description) || undefined,
        priority: ['low', 'normal', 'urgent'].includes(body.priority) ? body.priority : 'normal',
        status: ['open', 'in_progress', 'done'].includes(body.status) ? body.status : 'open',
        vendorName: cleanStr(body.vendorName) || undefined,
        cost: toNum(body.cost),
        costCurrency: body.costCurrency === 'USD' ? 'USD' : 'RWF',
        openedAt: new Date().toISOString(),
      }
    }

    const created = await auth.payload.create({
      collection: col,
      user: auth.user,
      overrideAccess: true,
      depth: 1,
      data: data as any,
    })

    return NextResponse.json({ item: created }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, `Could not create ${entity} record.`) },
      { status: 400 }
    )
  }
}
