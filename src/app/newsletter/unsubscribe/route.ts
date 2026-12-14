import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { hashToken } from '@/lib/tokens'

async function processUnsubscribe(token: string | null) {
  if (!token) return null
  const tokenHash = hashToken(token)
  const payload = await getPayload({ config })

  const subscriberRes = await payload.find({
    collection: 'subscribers',
    where: { unsubscribeTokenHash: { equals: tokenHash } },
    limit: 1,
    overrideAccess: true,
  })

  if (subscriberRes.totalDocs === 0) return null

  const sub = subscriberRes.docs[0]
  await payload.update({
    collection: 'subscribers',
    id: sub.id,
    overrideAccess: true,
    data: {
      status: 'unsubscribed',
      unsubscribedAt: new Date().toISOString(),
    },
  })

  return sub.locale === 'fr' ? '/fr/newsletter/desinscrit' : '/newsletter/unsubscribed'
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')
  const target = await processUnsubscribe(token)
  return NextResponse.redirect(new URL(target || '/', req.url))
}

export async function POST(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')
  await processUnsubscribe(token)
  return NextResponse.json({ ok: true })
}
