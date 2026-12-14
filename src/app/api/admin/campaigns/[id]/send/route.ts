import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { runCampaignSend } from '@/jobs/runners'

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

  const campaign = await payload
    .findByID({ collection: 'campaigns', id, overrideAccess: true })
    .catch(() => null)

  if (!campaign) {
    return NextResponse.json({ error: 'Campaign not found.' }, { status: 404 })
  }

  if (campaign.status !== 'draft') {
    return NextResponse.json(
      { error: `Campaign status is "${campaign.status}" and cannot be resent.` },
      { status: 409 }
    )
  }

  const confirmedCount = await payload.count({
    collection: 'subscribers',
    where: { status: { equals: 'confirmed' } },
    overrideAccess: true,
  })

  await payload.update({
    collection: 'campaigns',
    id,
    overrideAccess: true,
    data: { status: 'sending' },
  })

  try {
    const result = await runCampaignSend(payload, id)
    return NextResponse.json({
      ok: true,
      recipientCount: result.sentCount,
      confirmedCount: confirmedCount.totalDocs,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to send campaign.' }, { status: 500 })
  }
}
