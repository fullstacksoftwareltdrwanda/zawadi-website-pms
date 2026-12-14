import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { hashToken, deriveUnsubscribeToken } from '@/lib/tokens'

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')
  if (!token) {
    return NextResponse.redirect(new URL('/', req.url))
  }

  const tokenHash = hashToken(token)
  const payload = await getPayload({ config })

  const subscriberRes = await payload.find({
    collection: 'subscribers',
    where: { confirmTokenHash: { equals: tokenHash } },
    limit: 1,
    overrideAccess: true,
  })

  if (subscriberRes.totalDocs > 0) {
    const sub = subscriberRes.docs[0]
    const consentMs = sub.consentAt ? new Date(sub.consentAt).getTime() : Date.now()
    if (Date.now() - consentMs > SEVEN_DAYS_MS) {
      const homeTarget = sub.locale === 'fr' ? '/fr' : '/'
      return NextResponse.redirect(new URL(homeTarget, req.url))
    }

    const { tokenHash: unsubHash } = deriveUnsubscribeToken(sub.email)
    await payload.update({
      collection: 'subscribers',
      id: sub.id,
      overrideAccess: true,
      data: {
        status: 'confirmed',
        confirmedAt: new Date().toISOString(),
        confirmTokenHash: '',
        unsubscribeTokenHash: sub.unsubscribeTokenHash || unsubHash,
      },
    })

    const target = sub.locale === 'fr' ? '/fr/newsletter/confirme' : '/newsletter/confirmed'
    return NextResponse.redirect(new URL(target, req.url))
  }

  return NextResponse.redirect(new URL('/', req.url))
}
