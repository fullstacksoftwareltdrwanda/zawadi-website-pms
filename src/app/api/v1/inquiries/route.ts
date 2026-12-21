import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { guardPublicPost } from '@/lib/request-guard'
import { inquirySchema } from '@/lib/validators'
import { parseAdminRecipients, sendEmail } from '@/lib/email'
import { renderInquiryAcknowledgementEmail, renderInquiryAlertEmail } from '@/emails'

export async function POST(req: NextRequest) {
  const guard = await guardPublicPost(req, inquirySchema, {
    successOnHoneypotStatus: 201,
  })
  if (!guard.ok) return guard.response

  try {
    const data = guard.data
    const payload = await getPayload({ config })

    let propertyReference: string | undefined
    let resolvedPropId: number | string | undefined
    if (data.propertyId) {
      const prop = await payload
        .findByID({
          collection: 'properties',
          id: data.propertyId,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null)
      if (prop) {
        propertyReference = prop.reference || undefined
        resolvedPropId = prop.id
      }
    }

    const inquiry = await payload.create({
      collection: 'inquiries',
      overrideAccess: true,
      data: {
        type: data.type,
        name: data.name,
        phone: data.phone || undefined,
        email: data.email || undefined,
        message: data.message,
        preferredTime: data.type === 'meeting' ? data.preferredTime || undefined : undefined,
        property: resolvedPropId as any,
        locale: data.locale,
        consentAt: new Date().toISOString(),
        status: 'new',
      },
    })

    await payload.create({
      collection: 'notifications',
      overrideAccess: true,
      data: {
        kind: 'inquiry',
        message:
          data.type === 'meeting'
            ? `New meeting request from ${data.name}`
            : `New inquiry from ${data.name}`,
        link: `/zawa/admin/collections/inquiries/${inquiry.id}`,
        read: false,
      },
    })

    const settings = await payload.findGlobal({ slug: 'settings', overrideAccess: true })
    const recipients = parseAdminRecipients((settings as any)?.adminRecipients)

    const alertEmail = renderInquiryAlertEmail({
      type: data.type,
      name: data.name,
      phone: data.phone || undefined,
      email: data.email || undefined,
      preferredTime: data.type === 'meeting' ? data.preferredTime || undefined : undefined,
      message: data.message,
      propertyReference,
      inquiryId: inquiry.id,
    })
    await sendEmail({ to: recipients, ...alertEmail }).catch((err) =>
      console.error('[INQUIRY_ALERT_EMAIL_ERROR]', err)
    )

    // Send acknowledgement to sender when email was supplied (Section 12.4 & 17.5)
    if (data.email && data.email.trim()) {
      const ackEmail = renderInquiryAcknowledgementEmail({
        locale: data.locale,
        name: data.name,
      })
      await sendEmail({ to: data.email.trim(), ...ackEmail }).catch((err) =>
        console.error('[INQUIRY_ACK_EMAIL_ERROR]', err)
      )
    }

    return NextResponse.json({ ok: true, id: inquiry.id }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Unable to submit message.' },
      { status: 500 }
    )
  }
}
