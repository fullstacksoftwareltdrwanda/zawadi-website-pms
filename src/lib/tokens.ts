import crypto from 'node:crypto'

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function generateConfirmToken(): { token: string; tokenHash: string } {
  const token = crypto.randomBytes(32).toString('hex')
  return { token, tokenHash: hashToken(token) }
}

/**
 * Generates a deterministic cryptographic unsubscribe token for a subscriber email
 * keyed with server secret, so plaintext tokens never need database storage while
 * unsubscribeTokenHash can always be verified cleanly.
 */
export function deriveUnsubscribeToken(email: string): {
  token: string
  tokenHash: string
} {
  const secret =
    process.env.PAYLOAD_SECRET ||
    'e4d29a5c68f18471b0b429d2bce376b3f71c4c92da104b28f731a5e182390145'
  const normalized = email.trim().toLowerCase()
  const token = crypto
    .createHmac('sha256', secret)
    .update(`unsubscribe:${normalized}`)
    .digest('hex')
  return {
    token,
    tokenHash: hashToken(token),
  }
}
