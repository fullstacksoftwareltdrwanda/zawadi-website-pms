import { describe, it, expect } from 'vitest'
import { computePriceRwf, convertCurrency, formatCurrency } from '@/lib/currency'
import { computeVisitorHash, isCrawlerUserAgent, parseDeviceType } from '@/lib/visits'
import { computeLeaseStatus, nextPropertyStatusFromLeases } from '@/lib/pms-rules'
import {
  buildWhatsAppUrl,
  DEFAULT_BOOKING_TEMPLATE_EN,
  DEFAULT_VISIT_TEMPLATE_EN,
  DEFAULT_VISIT_TEMPLATE_FR,
} from '@/lib/whatsapp'
import { TokenBucketRateLimiter } from '@/lib/rate-limit'
import { deriveUnsubscribeToken, hashToken } from '@/lib/tokens'
import { formatOpeningHoursDetailed, formatOpeningHoursSummary } from '@/lib/hours'
import { buildPropertySeoTitle } from '@/lib/seo'

describe('ZAWADI HOMES: Core Business Rules', () => {
  it('computes priceRwf and approximate conversions accurately', () => {
    expect(computePriceRwf(350_000_000, 'RWF', 1400)).toBe(350_000_000)
    expect(computePriceRwf(1500, 'USD', 1400)).toBe(2_100_000)
    expect(computePriceRwf(1500, 'USD', 1450)).toBe(2_175_000)

    expect(convertCurrency(140_000_000, 'RWF', 1400)).toEqual({
      amount: 100_000,
      currency: 'USD',
    })
    expect(convertCurrency(2000, 'USD', 1400)).toEqual({
      amount: 2_800_000,
      currency: 'RWF',
    })

    expect(formatCurrency(1400, 'USD', 'en')).toBe('$1,400')
    expect(formatCurrency(1400000, 'RWF', 'en')).toBe('1,400,000 RWF')
  })

  it('generates deterministic daily visitor hashes and isolates different days', () => {
    const salt = 'test_hash_secret_64_characters_long_for_unit_tests_validation123'
    const ip = '197.243.24.18'
    const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'

    const d1Morning = new Date('2026-11-25T06:00:00Z')
    const d1Night = new Date('2026-11-25T19:00:00Z')
    const d2Morning = new Date('2026-11-26T06:00:00Z')

    const h1 = computeVisitorHash(ip, ua, salt, d1Morning)
    const h2 = computeVisitorHash(ip, ua, salt, d1Night)
    const h3 = computeVisitorHash(ip, ua, salt, d2Morning)
    const hDiffIp = computeVisitorHash('197.243.24.19', ua, salt, d1Morning)

    expect(h1).toBe(h2)
    expect(h1).not.toBe(h3)
    expect(h1).not.toBe(hDiffIp)
    expect(h1).toHaveLength(24)
  })

  it('filters crawlers cleanly and parses coarse device types', () => {
    expect(isCrawlerUserAgent('Googlebot/2.1 (+http://www.google.com/bot.html)')).toBe(true)
    expect(isCrawlerUserAgent('Mozilla/5.0 (compatible; Bingbot/2.0; +http://www.bing.com/bingbot.htm)')).toBe(true)
    expect(isCrawlerUserAgent('Mozilla/5.0 (Linux; Android 13; Pixel 6) AppleWebKit/537.36 Mobile')).toBe(false)
    expect(parseDeviceType('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) Mobile')).toBe('mobile')
    expect(parseDeviceType('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('desktop')
  })

  it('computes lease status cleanly including start and end edge dates', () => {
    const start = '2026-11-10T00:00:00.000Z'
    const end = '2026-12-10T00:00:00.000Z'

    expect(computeLeaseStatus(start, end, new Date('2026-11-09T12:00:00Z'))).toBe('upcoming')
    expect(computeLeaseStatus(start, end, new Date('2026-11-10T08:00:00Z'))).toBe('active')
    expect(computeLeaseStatus(start, end, new Date('2026-12-10T18:00:00Z'))).toBe('active')
    expect(computeLeaseStatus(start, end, new Date('2026-12-11T00:05:00+02:00'))).toBe('ended')
  })

  it('updates property rental occupancy status only for For rent properties cleanly', () => {
    expect(
      nextPropertyStatusFromLeases({
        listingCategory: 'rent',
        currentPropertyStatus: 'available',
        activeLeaseCount: 1,
      })
    ).toBe('occupied')

    expect(
      nextPropertyStatusFromLeases({
        listingCategory: 'rent',
        currentPropertyStatus: 'occupied',
        activeLeaseCount: 0,
      })
    ).toBe('available')

    expect(
      nextPropertyStatusFromLeases({
        listingCategory: 'rent',
        currentPropertyStatus: 'reserved',
        activeLeaseCount: 0,
      })
    ).toBe('reserved')

    expect(
      nextPropertyStatusFromLeases({
        listingCategory: 'sale',
        currentPropertyStatus: 'available',
        activeLeaseCount: 1,
      })
    ).toBe('available')
  })

  it('builds encoded WhatsApp URLs for EN and FR templates', () => {
    const enUrl = buildWhatsAppUrl('250788211515', DEFAULT_VISIT_TEMPLATE_EN, {
      reference: 'ZH-0001',
      title: 'Villa in Kibagabaga',
      location: 'Kibagabaga, Gasabo',
    })
    expect(enUrl).toContain('https://wa.me/250788211515?text=')
    expect(enUrl).toContain('ZH-0001')

    const frUrl = buildWhatsAppUrl('+250 788 211 515', DEFAULT_VISIT_TEMPLATE_FR, {
      reference: 'ZH-0002',
      title: 'Appartement à Nyarutarama',
      location: 'Gasabo',
    })
    expect(frUrl).toContain('https://wa.me/250788211515?text=')
    expect(frUrl).toContain('Bonjour%20ZAWADI%20HOMES')

    const bookUrl = buildWhatsAppUrl('250788211515', DEFAULT_BOOKING_TEMPLATE_EN, {
      reference: 'ZH-0003',
      title: 'Plot',
      location: 'Bugesera',
    })
    expect(bookUrl).toContain('booking%20fee')
  })

  it('enforces 20 requests per minute rate limit cleanly', () => {
    const limiter = new TokenBucketRateLimiter(20, 60_000)
    const now = 1_000_000
    for (let i = 0; i < 20; i++) {
      expect(limiter.consume('visitor-1', now).allowed).toBe(true)
    }
    const blocked = limiter.consume('visitor-1', now + 100)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSec).toBeGreaterThanOrEqual(1)
  })

  it('derives deterministic unsubscribe hashes matching stored token hashes', () => {
    const { token, tokenHash } = deriveUnsubscribeToken('Client@Example.com')
    expect(hashToken(token)).toBe(tokenHash)
    expect(token).not.toBe(tokenHash)
  })

  it('formats dynamic opening hours and bilingual property SEO titles cleanly', () => {
    const uniformHours = [
      { day: 'Monday', open: '09:00', close: '18:00', closed: false },
      { day: 'Tuesday', open: '09:00', close: '18:00', closed: false },
    ]
    expect(formatOpeningHoursSummary(uniformHours, 'en')).toBe('09:00 to 18:00, every day')
    expect(formatOpeningHoursSummary(uniformHours, 'fr')).toBe('09:00 à 18:00, tous les jours')

    const customHours = [
      { day: 'Monday', open: '08:00', close: '17:00', closed: false },
      { day: 'Sunday', open: '08:00', close: '17:00', closed: true },
    ]
    expect(formatOpeningHoursDetailed(customHours, 'fr')).toBe('Lundi: 08:00–17:00 | Dimanche: Fermé')

    expect(buildPropertySeoTitle('Villa Nyarutarama', 'House', 'Gasabo', 'en')).toBe(
      'Villa Nyarutarama · House in Gasabo | ZAWADI HOMES'
    )
    expect(buildPropertySeoTitle('Villa Nyarutarama', 'Maison', 'Gasabo', 'fr')).toBe(
      'Villa Nyarutarama · Maison à Gasabo | ZAWADI HOMES'
    )
  })
})
