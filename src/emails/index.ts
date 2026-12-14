import { getSiteBaseUrl } from '@/lib/seo'
import { lexicalOrTextToHtml, lexicalOrTextToPlain } from '@/lib/lexical'

export interface RenderedEmail {
  subject: string
  html: string
  text: string
  headers?: Record<string, string>
}

function escapeHtml(text: string): string {
  return (text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function wrapHtmlEmail({
  heading,
  bodyHtml,
  footerExtraHtml = '',
}: {
  heading: string
  bodyHtml: string
  footerExtraHtml?: string
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#F6F7F5;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1E2A32;">
  <div style="max-width:580px;margin:28px auto;padding:0 16px;">
    <div style="background:#FFFFFF;border:1px solid #E3E7E4;border-radius:16px;padding:32px;">
      <div style="font-size:14px;font-weight:700;letter-spacing:0.08em;color:#0F3B4C;margin-bottom:20px;">ZAWADI HOMES</div>
      <h1 style="margin:0 0 16px 0;font-size:21px;line-height:1.25;color:#0F3B4C;">${escapeHtml(heading)}</h1>
      <div style="font-size:15px;line-height:1.65;color:#1E2A32;">${bodyHtml}</div>
      <hr style="border:none;border-top:1px solid #E3E7E4;margin:28px 0 16px 0;" />
      <div style="font-size:12px;line-height:1.5;color:#5F6B73;">
        ${footerExtraHtml}
        <p style="margin:0;">ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw</p>
      </div>
    </div>
  </div>
</body>
</html>`
}

// 1. Newsletter confirmation (Section 17.5)
export function renderNewsletterConfirmationEmail({
  locale,
  confirmUrl,
  unsubscribeUrl,
}: {
  locale: 'en' | 'fr'
  confirmUrl: string
  unsubscribeUrl: string
}): RenderedEmail {
  const isFr = locale === 'fr'
  const subject = isFr
    ? "Merci d'avoir visité ZAWADI HOMES. Confirmez votre inscription"
    : 'Thank you for visiting ZAWADI HOMES. Confirm your subscription'

  const heading = isFr ? 'Confirmez votre inscription' : 'Confirm your subscription'
  const intro = isFr
    ? "Merci d'avoir visité ZAWADI HOMES. Confirmez votre adresse e-mail pour recevoir nos nouvelles annonces et actualités."
    : 'Thank you for visiting ZAWADI HOMES. Confirm your email address to receive our new listings and updates.'
  const buttonLabel = isFr ? 'Confirmer mon inscription' : 'Confirm my subscription'
  const ignoreNote = isFr
    ? "Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer ce message."
    : 'If you did not ask for this, you can ignore this message.'
  const footerLine = isFr
    ? `Vous recevez ce message car vous vous êtes inscrit sur zawa.rw. <a href="${escapeHtml(unsubscribeUrl)}" style="color:#0F3B4C;">Se désabonner</a>`
    : `You receive this because you subscribed on zawa.rw. <a href="${escapeHtml(unsubscribeUrl)}" style="color:#0F3B4C;">Unsubscribe</a>`

  const bodyHtml = `
    <p style="margin:0 0 16px 0;">${escapeHtml(intro)}</p>
    <p style="margin:24px 0;">
      <a href="${escapeHtml(confirmUrl)}" style="display:inline-block;background-color:#0F3B4C;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:10px;font-weight:500;">${escapeHtml(buttonLabel)}</a>
    </p>
    <p style="margin:0 0 12px 0;font-size:13px;color:#5F6B73;">${escapeHtml(ignoreNote)}</p>
  `

  const html = wrapHtmlEmail({
    heading,
    bodyHtml,
    footerExtraHtml: `<p style="margin:0 0 8px 0;">${footerLine}</p>`,
  })

  const text = [
    intro,
    '',
    `${buttonLabel}: ${confirmUrl}`,
    '',
    ignoreNote,
    '',
    isFr ? `Se désabonner : ${unsubscribeUrl}` : `Unsubscribe: ${unsubscribeUrl}`,
    'ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw',
  ].join('\n')

  return {
    subject,
    html,
    text,
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  }
}

// 2. Inquiry acknowledgement (Section 17.5)
export function renderInquiryAcknowledgementEmail({
  locale,
  name,
}: {
  locale: 'en' | 'fr'
  name: string
}): RenderedEmail {
  const isFr = locale === 'fr'
  const subject = isFr ? 'Nous avons bien reçu votre message' : 'We received your message'
  const body = isFr
    ? "Merci d'avoir contacté ZAWADI HOMES. Nous vous répondrons dès que possible, généralement sous un jour ouvrable."
    : "Thank you for contacting ZAWADI HOMES. We'll reply as soon as possible, usually within one working day."

  const greeting = isFr ? `Bonjour ${name},` : `Hello ${name},`

  const html = wrapHtmlEmail({
    heading: subject,
    bodyHtml: `<p style="margin:0 0 12px 0;">${escapeHtml(greeting)}</p><p style="margin:0;">${escapeHtml(body)}</p>`,
  })

  const text = `${greeting}\n\n${body}\n\nZAWADI HOMES · Kigali, Rwanda · info@zawa.rw`

  return { subject, html, text }
}

// 3. Visit or booking alert (Admin - English)
export function renderIntentAlertEmail({
  type,
  reference,
  title,
  location,
  feeAmount,
  feeCurrency,
  locale,
  deviceType,
  intentId,
}: {
  type: 'visit' | 'booking'
  reference: string
  title: string
  location: string
  feeAmount: number
  feeCurrency: string
  locale: string
  deviceType: string
  intentId?: string | number
}): RenderedEmail {
  const isBooking = type === 'booking'
  const subject = isBooking
    ? `New booking request: ${reference}`
    : `New visit request: ${reference}`

  const base = getSiteBaseUrl()
  const adminLink = intentId
    ? `${base}/zawa/admin/collections/intents/${intentId}`
    : `${base}/zawa/admin/collections/intents`

  const feeText = feeAmount > 0 ? `${feeAmount.toLocaleString()} ${feeCurrency}` : 'No fee'

  const bodyHtml = `
    <p style="margin:0 0 14px 0;">A visitor tapped <strong>${isBooking ? 'Book' : 'Visit'}</strong> on WhatsApp.</p>
    <ul style="margin:0 0 18px 0;padding-left:20px;">
      <li><strong>Property:</strong> ${escapeHtml(reference)} · ${escapeHtml(title)}</li>
      <li><strong>Location:</strong> ${escapeHtml(location)}</li>
      <li><strong>Listed fee:</strong> ${escapeHtml(feeText)}</li>
      <li><strong>Language:</strong> ${escapeHtml(locale.toUpperCase())}</li>
      <li><strong>Device:</strong> ${escapeHtml(deviceType)}</li>
    </ul>
    <p style="margin:0;"><a href="${escapeHtml(adminLink)}" style="display:inline-block;background-color:#0F3B4C;color:#FFFFFF;text-decoration:none;padding:10px 20px;border-radius:10px;font-weight:500;">Open request in control room</a></p>
  `

  const text = [
    subject,
    `Property: ${reference} - ${title}`,
    `Location: ${location}`,
    `Listed fee: ${feeText}`,
    `Language: ${locale.toUpperCase()}`,
    `Device: ${deviceType}`,
    `Open: ${adminLink}`,
    'ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw',
  ].join('\n')

  return { subject, html: wrapHtmlEmail({ heading: subject, bodyHtml }), text }
}

// 4. Inquiry alert (Admin - English)
export function renderInquiryAlertEmail({
  type,
  name,
  phone,
  email,
  preferredTime,
  message,
  propertyReference,
  inquiryId,
}: {
  type: 'inquiry' | 'meeting'
  name: string
  phone?: string
  email?: string
  preferredTime?: string
  message: string
  propertyReference?: string
  inquiryId?: string | number
}): RenderedEmail {
  const subject =
    type === 'meeting'
      ? `New meeting request from ${name}`
      : `New inquiry from ${name}`

  const base = getSiteBaseUrl()
  const adminLink = inquiryId
    ? `${base}/zawa/admin/collections/inquiries/${inquiryId}`
    : `${base}/zawa/admin/collections/inquiries`

  const bodyHtml = `
    <ul style="margin:0 0 16px 0;padding-left:20px;">
      <li><strong>Name:</strong> ${escapeHtml(name)}</li>
      ${phone ? `<li><strong>Phone:</strong> ${escapeHtml(phone)}</li>` : ''}
      ${email ? `<li><strong>Email:</strong> ${escapeHtml(email)}</li>` : ''}
      ${preferredTime ? `<li><strong>Preferred time:</strong> ${escapeHtml(preferredTime)}</li>` : ''}
      ${propertyReference ? `<li><strong>Property:</strong> ${escapeHtml(propertyReference)}</li>` : ''}
    </ul>
    <div style="background:#F6F7F5;border:1px solid #E3E7E4;border-radius:10px;padding:14px;margin-bottom:18px;white-space:pre-wrap;">${escapeHtml(message)}</div>
    <p style="margin:0;"><a href="${escapeHtml(adminLink)}" style="display:inline-block;background-color:#0F3B4C;color:#FFFFFF;text-decoration:none;padding:10px 20px;border-radius:10px;font-weight:500;">Open inquiry in control room</a></p>
  `

  const text = [
    subject,
    `Name: ${name}`,
    phone ? `Phone: ${phone}` : '',
    email ? `Email: ${email}` : '',
    preferredTime ? `Preferred time: ${preferredTime}` : '',
    propertyReference ? `Property: ${propertyReference}` : '',
    '',
    message,
    '',
    `Open: ${adminLink}`,
    'ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw',
  ]
    .filter(Boolean)
    .join('\n')

  return { subject, html: wrapHtmlEmail({ heading: subject, bodyHtml }), text }
}

// 5. Daily summary email (Section 15.2 & 15.3 - English)
export function renderDailySummaryEmail({
  date,
  uniqueVisitors,
  visitRequests,
  bookingRequests,
  inquiries,
  newSubscribers,
}: {
  date: string
  uniqueVisitors: number
  visitRequests: number
  bookingRequests: number
  inquiries: number
  newSubscribers: number
}): RenderedEmail {
  const subject = `Daily summary for ${date}`
  const base = getSiteBaseUrl()
  const dashboardUrl = `${base}/zawa/admin`

  const bodyHtml = `
    <p style="margin:0 0 14px 0;">Here is today's activity summary on zawa.rw.</p>
    <ul style="margin:0 0 18px 0;padding-left:20px;">
      <li><strong>Unique visitors:</strong> ${uniqueVisitors}</li>
      <li><strong>Visit requests (WhatsApp):</strong> ${visitRequests}</li>
      <li><strong>Booking requests (WhatsApp):</strong> ${bookingRequests}</li>
      <li><strong>Contact &amp; meeting inquiries:</strong> ${inquiries}</li>
      <li><strong>New newsletter sign-ups:</strong> ${newSubscribers}</li>
    </ul>
    <p style="margin:0;"><a href="${escapeHtml(dashboardUrl)}" style="display:inline-block;background-color:#0F3B4C;color:#FFFFFF;text-decoration:none;padding:10px 20px;border-radius:10px;font-weight:500;">Open control room</a></p>
  `

  const text = [
    subject,
    `Unique visitors: ${uniqueVisitors}`,
    `Visit requests: ${visitRequests}`,
    `Booking requests: ${bookingRequests}`,
    `Inquiries: ${inquiries}`,
    `New subscribers: ${newSubscribers}`,
    `Dashboard: ${dashboardUrl}`,
    'ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw',
  ].join('\n')

  return { subject, html: wrapHtmlEmail({ heading: subject, bodyHtml }), text }
}

// 6. Lease reminder email (Section 14 & 15.2 - English)
export function renderLeaseReminderEmail({
  propertyTitle,
  tenantName,
  endDate,
  leaseId,
}: {
  propertyTitle: string
  tenantName: string
  endDate: string
  leaseId: string | number
}): RenderedEmail {
  const subject = `Lease ending on ${endDate}: ${propertyTitle}`
  const base = getSiteBaseUrl()
  const adminLink = `${base}/zawa/admin/collections/leases/${leaseId}`

  const bodyHtml = `
    <p style="margin:0 0 14px 0;">A lease is due to end within 60 days.</p>
    <ul style="margin:0 0 18px 0;padding-left:20px;">
      <li><strong>Property:</strong> ${escapeHtml(propertyTitle)}</li>
      <li><strong>Tenant:</strong> ${escapeHtml(tenantName)}</li>
      <li><strong>End date:</strong> ${escapeHtml(endDate)}</li>
    </ul>
    <p style="margin:0;"><a href="${escapeHtml(adminLink)}" style="display:inline-block;background-color:#0F3B4C;color:#FFFFFF;text-decoration:none;padding:10px 20px;border-radius:10px;font-weight:500;">Review lease in control room</a></p>
  `

  const text = [
    subject,
    `Property: ${propertyTitle}`,
    `Tenant: ${tenantName}`,
    `End date: ${endDate}`,
    `Open: ${adminLink}`,
    'ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw',
  ].join('\n')

  return { subject, html: wrapHtmlEmail({ heading: subject, bodyHtml }), text }
}

// 7. Owner report email (Section 14 & 15.2 - English)
export function renderOwnerReportEmail({
  ownerName,
  propertyCount,
  period,
}: {
  ownerName: string
  propertyCount: number
  period: string
}): RenderedEmail {
  const subject = `Monthly report for ${propertyCount} ${propertyCount === 1 ? 'property' : 'properties'}, ${period}`

  const bodyHtml = `
    <p style="margin:0 0 12px 0;">Hello ${escapeHtml(ownerName)},</p>
    <p style="margin:0 0 12px 0;">Please find attached your ZAWADI HOMES owner report for ${escapeHtml(period)}, covering ${propertyCount} ${propertyCount === 1 ? 'property' : 'properties'}.</p>
    <p style="margin:0;">If you have any questions, reply to this email or message us on WhatsApp at +250 788 211 515.</p>
  `

  const text = [
    `Hello ${ownerName},`,
    '',
    `Please find attached your ZAWADI HOMES owner report for ${period}, covering ${propertyCount} ${propertyCount === 1 ? 'property' : 'properties'}.`,
    'If you have any questions, reply to this email or message us on WhatsApp at +250 788 211 515.',
    '',
    'ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw',
  ].join('\n')

  return { subject, html: wrapHtmlEmail({ heading: 'Monthly owner report', bodyHtml }), text }
}

// 8. Newsletter campaign email (Section 15.2 & 17.5 - EN / FR)
export function renderCampaignEmail({
  locale,
  subject,
  body,
  unsubscribeUrl,
}: {
  locale: 'en' | 'fr'
  subject: string
  body: unknown
  unsubscribeUrl: string
}): RenderedEmail {
  const isFr = locale === 'fr'
  const bodyHtml = lexicalOrTextToHtml(body)
  const plainBody = lexicalOrTextToPlain(body)

  const footerLine = isFr
    ? `Vous recevez ce message car vous vous êtes inscrit sur zawa.rw. <a href="${escapeHtml(unsubscribeUrl)}" style="color:#0F3B4C;">Se désabonner</a>`
    : `You receive this because you subscribed on zawa.rw. <a href="${escapeHtml(unsubscribeUrl)}" style="color:#0F3B4C;">Unsubscribe</a>`

  const html = wrapHtmlEmail({
    heading: subject,
    bodyHtml,
    footerExtraHtml: `<p style="margin:0 0 8px 0;">${footerLine}</p>`,
  })

  const text = [
    subject,
    '',
    plainBody,
    '',
    isFr
      ? `Vous recevez ce message car vous vous êtes inscrit sur zawa.rw. Se désabonner : ${unsubscribeUrl}`
      : `You receive this because you subscribed on zawa.rw. Unsubscribe: ${unsubscribeUrl}`,
    'ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw',
  ].join('\n')

  return {
    subject,
    html,
    text,
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  }
}

// 9. Optional instant unique visitor email (Section 15.3)
export function renderVisitAlertEmail({ path, locale }: { path: string; locale: string }): RenderedEmail {
  const subject = `New unique visitor on ${path}`
  const bodyHtml = `<p style="margin:0;">A new unique visitor viewed <strong>${escapeHtml(path)}</strong> (${escapeHtml(locale.toUpperCase())}).</p>`
  const text = `A new unique visitor viewed ${path} (${locale.toUpperCase()}).\nZAWADI HOMES · Kigali, Rwanda · info@zawa.rw`
  return { subject, html: wrapHtmlEmail({ heading: subject, bodyHtml }), text }
}
