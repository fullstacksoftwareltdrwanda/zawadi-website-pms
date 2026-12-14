import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { renderToBuffer } from '@react-pdf/renderer'
import React from 'react'
import { OwnerReportDocument } from '@/lib/pdf/OwnerReport'
import { sendEmail } from '@/lib/email'
import { renderOwnerReportEmail } from '@/emails'
import { writeAuditLog } from '@/lib/audit'

async function buildOwnerReportData(
  payload: any,
  ownerId: string,
  fromParam?: string | null,
  toParam?: string | null
) {
  const owner = await payload
    .findByID({ collection: 'owners', id: ownerId, overrideAccess: true })
    .catch(() => null)
  if (!owner) return null

  const now = new Date()
  const defaultFrom = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  const defaultTo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59))

  const fromDate = fromParam ? new Date(fromParam) : defaultFrom
  const toDate = toParam ? new Date(`${toParam}T23:59:59.999Z`) : defaultTo
  const fromIso = Number.isNaN(fromDate.getTime()) ? defaultFrom.toISOString() : fromDate.toISOString()
  const toIso = Number.isNaN(toDate.getTime()) ? defaultTo.toISOString() : toDate.toISOString()

  const periodLabel = `${fromIso.slice(0, 10)} to ${toIso.slice(0, 10)}`

  const propertiesRes = await payload.find({
    collection: 'properties',
    where: { owner: { equals: ownerId } },
    limit: 200,
    depth: 0,
    locale: 'en',
    overrideAccess: true,
  })

  const propIds = propertiesRes.docs.map((p: any) => p.id)
  const propTitleMap = new Map<string, string>()
  for (const p of propertiesRes.docs) {
    propTitleMap.set(String(p.id), `${p.reference} (${p.title || 'Property'})`)
  }

  let leasesDocs: any[] = []
  let maintenanceDocs: any[] = []
  let documentCount = 0

  if (propIds.length > 0) {
    const [leasesRes, maintRes, docsCount] = await Promise.all([
      payload.find({
        collection: 'leases',
        where: {
          and: [
            { property: { in: propIds } },
            { startDate: { less_than_equal: toIso } },
            { endDate: { greater_than_equal: fromIso } },
            { status: { equals: 'active' } },
          ],
        },
        depth: 1,
        limit: 200,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'maintenance',
        where: {
          and: [
            { property: { in: propIds } },
            {
              or: [
                { status: { in: ['open', 'in_progress'] } },
                {
                  and: [
                    { openedAt: { greater_than_equal: fromIso } },
                    { openedAt: { less_than_equal: toIso } },
                  ],
                },
                {
                  and: [
                    { closedAt: { greater_than_equal: fromIso } },
                    { closedAt: { less_than_equal: toIso } },
                  ],
                },
              ],
            },
          ],
        },
        depth: 1,
        limit: 200,
        overrideAccess: true,
      }),
      payload.count({
        collection: 'documents',
        where: {
          or: [{ owner: { equals: ownerId } }, { property: { in: propIds } }],
        },
        overrideAccess: true,
      }),
    ])

    leasesDocs = leasesRes.docs
    maintenanceDocs = maintRes.docs
    documentCount = docsCount.totalDocs
  } else {
    const docsCount = await payload.count({
      collection: 'documents',
      where: { owner: { equals: ownerId } },
      overrideAccess: true,
    })
    documentCount = docsCount.totalDocs
  }

  const docElement = React.createElement(OwnerReportDocument, {
    ownerName: owner.name,
    period: periodLabel,
    properties: propertiesRes.docs.map((p: any) => ({
      title: typeof p.title === 'string' ? p.title : p.title?.en || 'Property',
      status: p.status,
      ref: p.reference,
    })),
    leases: leasesDocs.map((l: any) => {
      const pid = typeof l.property === 'object' ? l.property?.id : l.property
      const tenantName =
        typeof l.tenant === 'object' && l.tenant?.name ? l.tenant.name : `Tenant #${l.tenant}`
      return {
        property: propTitleMap.get(String(pid)) || `Property #${pid}`,
        tenant: tenantName,
        amount: l.rentAmount,
        currency: (l.rentCurrency === 'USD' ? 'USD' : 'RWF') as 'RWF' | 'USD',
        period: l.rentPeriod,
      }
    }),
    maintenance: maintenanceDocs.map((m: any) => {
      const pid = typeof m.property === 'object' ? m.property?.id : m.property
      return {
        title: m.title,
        property: propTitleMap.get(String(pid)) || `Property #${pid}`,
        cost: m.cost || 0,
        currency: (m.costCurrency === 'USD' ? 'USD' : 'RWF') as 'RWF' | 'USD',
        status: m.status,
        priority: m.priority,
      }
    }),
    documentCount,
  })

  const pdfBuffer = await renderToBuffer(docElement as any)

  return {
    owner,
    propertyCount: propertiesRes.docs.length,
    periodLabel,
    pdfBuffer: Buffer.from(pdfBuffer),
  }
}

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })

  if (!user || (user as any).mustChangePassword) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const ownerId = req.nextUrl.searchParams.get('owner')
  if (!ownerId) {
    return NextResponse.json({ error: 'Missing owner parameter.' }, { status: 400 })
  }

  const data = await buildOwnerReportData(
    payload,
    ownerId,
    req.nextUrl.searchParams.get('from'),
    req.nextUrl.searchParams.get('to')
  )

  if (!data) {
    return NextResponse.json({ error: 'Owner not found.' }, { status: 404 })
  }

  return new NextResponse(new Uint8Array(data.pdfBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="Owner-Report-${data.owner.name.replace(/\s+/g, '_')}.pdf"`,
      'Cache-Control': 'private, no-store',
    },
  })
}

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })

  if (!user || (user as any).mustChangePassword) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json().catch(() => ({}))
  const { ownerId, from, to } = body || {}

  if (!ownerId) {
    return NextResponse.json({ error: 'Missing ownerId.' }, { status: 400 })
  }

  const data = await buildOwnerReportData(payload, String(ownerId), from, to)
  if (!data) {
    return NextResponse.json({ error: 'Owner not found.' }, { status: 404 })
  }

  if (!data.owner.email) {
    return NextResponse.json(
      { error: 'This owner does not have an email address saved.' },
      { status: 400 }
    )
  }

  const rendered = renderOwnerReportEmail({
    ownerName: data.owner.name,
    propertyCount: data.propertyCount,
    period: data.periodLabel,
  })

  const filename = `Owner-Report-${data.owner.name.replace(/\s+/g, '_')}.pdf`

  await sendEmail({
    to: data.owner.email,
    ...rendered,
    attachments: [{ filename, content: data.pdfBuffer }],
  })

  await writeAuditLog({
    payload,
    actorId: user.id,
    action: 'send',
    collection: 'owners',
    documentId: data.owner.id,
    summary: `Emailed owner report (${data.periodLabel}) to ${data.owner.email}`,
  })

  return NextResponse.json({ ok: true, sentTo: data.owner.email })
}
