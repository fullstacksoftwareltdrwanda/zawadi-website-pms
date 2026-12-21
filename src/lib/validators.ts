import { z } from 'zod'

export const inquirySchema = z
  .object({
    type: z.enum(['inquiry', 'meeting']).default('inquiry'),
    name: z.string().trim().min(2, 'Enter your name.').max(120),
    phone: z.string().trim().max(40).optional().or(z.literal('')),
    email: z.string().trim().email('Enter a valid email address.').optional().or(z.literal('')),
    message: z
      .string()
      .trim()
      .min(10, 'Message must be at least 10 characters.')
      .max(2000, 'Message must be under 2,000 characters.'),
    preferredTime: z.string().trim().max(120).optional().or(z.literal('')),
    propertyId: z.union([z.string(), z.number()]).optional().nullable(),
    locale: z.enum(['en', 'fr']).default('en'),
    consent: z.literal(true, {
      error: 'Accept consent before sending.',
    }),
    website: z.string().max(0).optional().default(''),
  })
  .refine(
    (data) =>
      Boolean(data.phone && data.phone.trim().length > 0) ||
      Boolean(data.email && data.email.trim().length > 0),
    {
      message: 'Enter a phone number or an email address.',
      path: ['phone'],
    }
  )

export const intentSchema = z.object({
  type: z.enum(['visit', 'booking']),
  propertyId: z.union([z.string().min(1), z.number().int().positive()]),
  locale: z.enum(['en', 'fr']).default('en'),
})

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  name: z.string().trim().max(120).optional().or(z.literal('')),
  locale: z.enum(['en', 'fr']).default('en'),
  consent: z.literal(true, {
    error: 'Accept consent before subscribing.',
  }),
  website: z.string().max(0).optional().default(''),
})

export const visitSchema = z.object({
  path: z.string().max(500).default('/'),
  locale: z.enum(['en', 'fr']).default('en'),
  propertyId: z.union([z.string(), z.number()]).optional().nullable(),
  referrer: z.string().max(500).optional().nullable(),
})

export const ALLOWED_TOUR_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'www.youtube-nocookie.com',
  'youtu.be',
  'vimeo.com',
  'player.vimeo.com',
  'my.matterport.com',
])

export function isValidVirtualTourUrl(raw?: string | null): boolean {
  if (!raw || raw.trim() === '') return true
  try {
    const u = new URL(raw.trim())
    if (u.protocol !== 'https:') return false
    return ALLOWED_TOUR_HOSTS.has(u.hostname.toLowerCase())
  } catch {
    return false
  }
}

export function isValidInstagramUrl(raw?: string | null): boolean {
  if (!raw || raw.trim() === '') return true
  try {
    const u = new URL(raw.trim())
    if (u.protocol !== 'https:') return false
    const host = u.hostname.toLowerCase()
    return host === 'instagram.com' || host === 'www.instagram.com'
  } catch {
    return false
  }
}

export function toVirtualTourEmbedUrl(raw?: string | null): string | null {
  if (!raw || !isValidVirtualTourUrl(raw)) return null
  try {
    const u = new URL(raw.trim())
    const host = u.hostname.toLowerCase()
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '').split('/')[0]
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null
    }
    if (host.includes('youtube')) {
      if (u.pathname.startsWith('/embed/')) {
        return `https://www.youtube-nocookie.com${u.pathname}`
      }
      const id = u.searchParams.get('v')
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null
    }
    if (host === 'vimeo.com') {
      const id = u.pathname.replace(/^\//, '').split('/')[0]
      return id ? `https://player.vimeo.com/video/${encodeURIComponent(id)}` : null
    }
    if (host === 'player.vimeo.com') {
      return u.toString()
    }
    if (host === 'my.matterport.com') {
      return u.toString()
    }
    return null
  } catch {
    return null
  }
}
