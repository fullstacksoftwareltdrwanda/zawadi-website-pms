import { Resend } from 'resend'

export interface SendEmailPayload {
  to: string | string[]
  subject: string
  html: string
  text: string
  headers?: Record<string, string>
  attachments?: Array<{
    filename: string
    content: Buffer
  }>
}

export function parseAdminRecipients(raw?: string | null): string[] {
  if (!raw || !raw.trim()) return ['info@zawa.rw']
  const list = raw
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter((s) => s.includes('@'))
  return list.length > 0 ? list : ['info@zawa.rw']
}

export async function sendEmail(payload: SendEmailPayload): Promise<{ id: string; mode: 'log' | 'send' }> {
  const mode = process.env.EMAIL_MODE === 'send' ? 'send' : 'log'
  const from = process.env.EMAIL_FROM || 'ZAWADI HOMES <info@zawa.rw>'
  const replyTo = process.env.EMAIL_REPLY_TO || 'info@zawa.rw'
  const recipients = Array.isArray(payload.to) ? payload.to : [payload.to]

  if (mode === 'log' || !process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 're_placeholder_secret') {
    console.log(
      `[EMAIL LOG] To: ${recipients.join(', ')} | From: ${from} | Subject: ${payload.subject}\n${payload.text}\n---`
    )
    return { id: `log-${Date.now()}`, mode: 'log' }
  }

  const resend = new Resend(process.env.RESEND_API_KEY)
  const response = await resend.emails.send({
    from,
    to: recipients,
    replyTo,
    subject: payload.subject,
    html: payload.html,
    text: payload.text,
    headers: payload.headers,
    attachments: payload.attachments,
  })

  if (response.error) {
    throw new Error(`Resend failed: ${response.error.message}`)
  }

  return { id: response.data?.id || `sent-${Date.now()}`, mode: 'send' }
}
