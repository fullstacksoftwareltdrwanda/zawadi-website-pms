import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })

  if (!user || (user as any).mustChangePassword) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await payload.update({
    collection: 'notifications',
    id,
    overrideAccess: true,
    data: { read: true },
  })

  return NextResponse.json({ ok: true })
}
