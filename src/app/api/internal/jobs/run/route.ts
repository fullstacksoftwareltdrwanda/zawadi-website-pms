import { NextRequest, NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'
import { runAllScheduledAndQueuedJobs } from '@/jobs/runners'

export async function POST(req: NextRequest) {
  const expectedSecret = process.env.JOBS_SECRET
  if (!expectedSecret) {
    return NextResponse.json({ error: 'JOBS_SECRET is not configured.' }, { status: 500 })
  }

  const authHeader = req.headers.get('authorization') || ''
  const match = /^Bearer\s+(.+)$/i.exec(authHeader)
  if (!match) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supplied = Buffer.from(match[1], 'utf8')
  const expected = Buffer.from(expectedSecret, 'utf8')

  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const payload = await getPayload({ config })
    const summary = await runAllScheduledAndQueuedJobs(payload)
    return NextResponse.json({ ok: true, summary })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Job execution failed.' }, { status: 500 })
  }
}
