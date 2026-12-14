import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { guardPublicPost } from '@/lib/request-guard'
import { newsletterSchema } from '@/lib/validators'
import { deriveUnsubscribeToken, generateConfirmToken } from '@/lib/tokens'
import { getSiteBaseUrl } from '@/lib/seo'
import { sendEmail } from '@/lib/email'
import { renderNewsletterConfirmationEmail } from '@/emails'

export async function POST(req: NextRequest) {
  const guard = await guardPublicPost(req, newsletterSchema, {
    successOnHoneypotStatus: 202,
  })
  if (!guard.ok) return guard.response

  try {
    const { data } = guard
    const email = data.email.toLowerCase().trim()
    const payload = await getPayload({ config })

    const existing = await payload.find({
      collection: 'subscribers',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })

    const sub = existing.docs[0]
    // Never reveal in response whether email already exists (Section 12.1)
    if (sub && sub.status === 'confirmed') {
      return NextResponse.json({ ok: true }, { status: 202 })
    }

    const { token: confirmToken, tokenHash: confirmTokenHash } = generateConfirmToken()
    const { token: unsubToken, tokenHash: unsubscribeTokenHash } = deriveUnsubscribeToken(email)

    if (sub) {
      await payload.update({
        collection: 'subscribers',
        id: sub.id,
        overrideAccess: true,
        data: {
          name: data.name || sub.name || undefined,
          locale: data.locale,
          status: 'pending',
          confirmTokenHash,
          unsubscribeTokenHash,
          consentAt: new Date().toISOString(),
        },
      })
    } else {
      await payload.create({
        collection: 'subscribers',
        overrideAccess: true,
        data: {
          email,
          name: data.name || undefined,
          locale: data.locale,
          status: 'pending',
          confirmTokenHash,
          unsubscribeTokenHash,
          consentAt: new Date().toISOString(),
          source: 'site',
        },
      })

      await payload.create({
        collection: 'notifications',
        overrideAccess: true,
        data: {
          kind: 'subscriber',
          message: `New newsletter sign-up (${data.locale.toUpperCase()}): ${email}`,
          link: '/zawa/admin/collections/subscribers',
          read: false,
        },
      })
    }

    const base = getSiteBaseUrl()
    const confirmUrl = `${base}/newsletter/confirm?token=${confirmToken}`
    const unsubscribeUrl = `${base}/newsletter/unsubscribe?token=${unsubToken}`

    const rendered = renderNewsletterConfirmationEmail({
      locale: data.locale,
      confirmUrl,
      unsubscribeUrl,
    })

    await sendEmail({
      to: email,
      ...rendered,
    })

    return NextResponse.json({ ok: true }, { status: 202 })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Unable to process subscription.' },
      { status: 500 }
    )
  }
}
