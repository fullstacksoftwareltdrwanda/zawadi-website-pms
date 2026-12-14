import crypto from 'node:crypto'
import { isbot } from 'isbot'

export function getKigaliDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Kigali',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function getKigaliHour(date: Date = new Date()): number {
  const hourStr = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Kigali',
    hour: '2-digit',
    hour12: false,
  }).format(date)
  const parsed = Number.parseInt(hourStr, 10)
  return Number.isNaN(parsed) ? 0 : parsed % 24
}

export function computeVisitorHash(
  ip: string,
  userAgent: string,
  secret?: string,
  date: Date = new Date()
): string {
  const salt =
    secret ||
    process.env.VISIT_HASH_SECRET ||
    'c389f41b802a468d9980d2382f14c81a510c4bc7981da4f06839be482f05a183'
  const kigaliDate = getKigaliDate(date)
  return crypto
    .createHmac('sha256', salt)
    .update(`${ip}:${userAgent}:${kigaliDate}`)
    .digest('hex')
    .substring(0, 24)
}

export function isCrawlerUserAgent(userAgent: string): boolean {
  if (!userAgent) return false
  return isbot(userAgent)
}

export function parseDeviceType(
  userAgent: string
): 'mobile' | 'tablet' | 'desktop' | 'other' {
  if (!userAgent) return 'other'
  const ua = userAgent.toLowerCase()
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    return 'tablet'
  }
  if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) {
    return 'mobile'
  }
  if (/windows|macintosh|linux|x11/i.test(ua)) {
    return 'desktop'
  }
  return 'other'
}

export function parseBrowser(userAgent: string): string {
  if (!userAgent) return 'Unknown'
  if (/Edg\//i.test(userAgent)) return 'Edge'
  if (/Chrome\//i.test(userAgent) && !/Edg\//i.test(userAgent)) return 'Chrome'
  if (/Firefox\//i.test(userAgent)) return 'Firefox'
  if (/Safari\//i.test(userAgent) && !/Chrome\//i.test(userAgent)) return 'Safari'
  return 'Other'
}
