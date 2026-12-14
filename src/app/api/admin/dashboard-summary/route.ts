import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { fetchDashboardSummaryData } from '@/lib/dashboard'

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })

  if (!user || (user as any).mustChangePassword) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const summary = await fetchDashboardSummaryData(payload)
  return NextResponse.json(summary)
}
