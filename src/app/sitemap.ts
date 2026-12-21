import type { MetadataRoute } from 'next'
import { getCachedSitemapData } from '@/lib/cms-cache'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://zawa.rw').replace(/\/$/, '')

  const fixedRoutes: Array<{ en: string; fr: string; priority: number }> = [
    { en: '', fr: '', priority: 1.0 },
    { en: '/properties', fr: '/biens', priority: 0.9 },
    { en: '/developments', fr: '/developpements', priority: 0.8 },
    { en: '/services', fr: '/services', priority: 0.8 },
    { en: '/blog', fr: '/blog', priority: 0.7 },
    { en: '/faqs', fr: '/faq', priority: 0.6 },
    { en: '/about', fr: '/a-propos', priority: 0.7 },
    { en: '/contact', fr: '/contact', priority: 0.8 },
    { en: '/fees', fr: '/frais', priority: 0.6 },
    { en: '/privacy', fr: '/confidentialite', priority: 0.5 },
    { en: '/terms', fr: '/conditions', priority: 0.5 },
  ]

  const entries: MetadataRoute.Sitemap = []

  const addPair = (enPath: string, frPath: string, lastModified: Date, priority: number) => {
    const enUrl = `${siteUrl}${enPath}`
    const frUrl = `${siteUrl}/fr${frPath}`
    const alternates = {
      languages: {
        en: enUrl,
        fr: frUrl,
        'x-default': enUrl,
      },
    }
    entries.push(
      {
        url: enUrl,
        lastModified,
        changeFrequency: 'daily',
        priority,
        alternates,
      },
      {
        url: frUrl,
        lastModified,
        changeFrequency: 'daily',
        priority,
        alternates,
      }
    )
  }

  for (const r of fixedRoutes) {
    addPair(r.en, r.fr, new Date(), r.priority)
  }

  try {
    const { properties, developments, services, pages } = await getCachedSitemapData()

    for (const p of properties) {
      addPair(
        `/properties/${p.slug}`,
        `/biens/${p.slug}`,
        new Date(p.updatedAt),
        0.85
      )
    }

    for (const d of developments) {
      addPair(
        `/developments/${d.slug}`,
        `/developpements/${d.slug}`,
        new Date(d.updatedAt),
        0.8
      )
    }

    for (const s of services) {
      addPair(
        `/services/${s.slug}`,
        `/services/${s.slug}`,
        new Date(s.updatedAt),
        0.7
      )
    }

    const reservedSystemSlugs = new Set([
      'home',
      'about',
      'a-propos',
      'services',
      'contact',
      'fees',
      'frais',
      'privacy',
      'confidentialite',
      'terms',
      'conditions',
    ])

    for (const page of pages) {
      const slug = typeof page.slug === 'string' ? page.slug : ''
      if (!slug || reservedSystemSlugs.has(slug)) continue
      addPair(`/${slug}`, `/${slug}`, new Date(page.updatedAt), 0.6)
    }
  } catch {
    // Graceful static fallback when DB unavailable during build
  }

  return entries
}
