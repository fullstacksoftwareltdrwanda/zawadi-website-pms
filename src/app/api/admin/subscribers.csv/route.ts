import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

function csvEscape(val: unknown): string {
  const str = val === null || val === undefined ? '' : String(val)
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })

  if (!user || (user as any).mustChangePassword) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const rows: string[] = [
    ['email', 'name', 'locale', 'status', 'source', 'consentAt', 'confirmedAt', 'unsubscribedAt'].join(','),
  ]

  let page = 1
  let hasNext = true

  while (hasNext) {
    const res = await payload.find({
      collection: 'subscribers',
      sort: '-createdAt',
      limit: 200,
      page,
      overrideAccess: true,
    })

    for (const s of res.docs) {
      rows.push(
        [
          csvEscape(s.email),
          csvEscape(s.name),
          csvEscape(s.locale),
          csvEscape(s.status),
          csvEscape(s.source),
          csvEscape(s.consentAt),
          csvEscape(s.confirmedAt),
          csvEscape(s.unsubscribedAt),
        ].join(',')
      )
    }

    hasNext = res.hasNextPage
    page++
  }

  const csvBody = rows.join('\r\n')
  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="zawadi-subscribers.csv"',
      'Cache-Control': 'private, no-store',
    },
  })
}
