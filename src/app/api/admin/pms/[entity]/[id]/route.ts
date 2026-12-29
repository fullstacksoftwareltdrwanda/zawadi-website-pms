import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

const ALLOWED_ENTITIES = ['owners', 'tenants', 'units', 'leases', 'maintenance', 'documents'] as const
type PmsEntity = (typeof ALLOWED_ENTITIES)[number]

function toId(val: unknown): number | string | null | undefined {
  if (val === null) return null
  if (val === undefined || val === '') return null
  const s = String(val).trim()
  if (!s) return null
  return /^\d+$/.test(s) ? Number(s) : s
}

function cleanStr(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function toNum(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null
  const n = Number(val)
  return Number.isFinite(n) ? n : null
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ entity: string; id: string }> }
) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  const { entity, id } = await context.params
  if (!(ALLOWED_ENTITIES as readonly string[]).includes(entity) || entity === 'documents') {
    return NextResponse.json({ error: 'Update not supported for this entity.' }, { status: 400 })
  }

  try {
    const col = entity as Exclude<PmsEntity, 'documents'>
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
        email: cleanStr(body.email) || null,
        notes: cleanStr(body.notes) || null,
      }
    } else if (col === 'tenants') {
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
      data = {
        property,
        label,
        floor: cleanStr(body.floor) || null,
        status: ['vacant', 'occupied', 'reserved', 'maintenance'].includes(body.status)
          ? body.status
          : 'vacant',
        notes: cleanStr(body.notes) || null,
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
        notes: cleanStr(body.notes) || null,
      }
    } else if (col === 'maintenance') {
      if (body.quickStatusOnly && ['open', 'in_progress', 'done'].includes(body.status)) {
        data = { status: body.status }
      } else {
        const title = cleanStr(body.title)
        const property = toId(body.property)
        if (!title || !property) {
          return NextResponse.json({ error: 'Repair title and property are required.' }, { status: 400 })
        }
        data = {
          title,
          property,
          unit: toId(body.unit),
          description: cleanStr(body.description) || null,
          priority: ['low', 'normal', 'urgent'].includes(body.priority) ? body.priority : 'normal',
          status: ['open', 'in_progress', 'done'].includes(body.status) ? body.status : 'open',
          vendorName: cleanStr(body.vendorName) || null,
          cost: toNum(body.cost),
          costCurrency: body.costCurrency === 'USD' ? 'USD' : 'RWF',
        }
      }
    }

    const updated = await auth.payload.update({
      collection: col,
      id,
      user: auth.user,
      overrideAccess: true,
      depth: 1,
      data: data as any,
    })

    return NextResponse.json({ item: updated })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, `Could not update ${entity} record.`) },
      { status: 400 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ entity: string; id: string }> }
) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  const { entity, id } = await context.params
  if (!(ALLOWED_ENTITIES as readonly string[]).includes(entity)) {
    return NextResponse.json({ error: 'Unknown PMS entity.' }, { status: 404 })
  }

  try {
    await auth.payload.delete({
      collection: entity as PmsEntity,
      id,
      user: auth.user,
      overrideAccess: true,
    })
    return NextResponse.json({ deleted: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, `Could not delete ${entity} record.`) },
      { status: 400 }
    )
  }
}
