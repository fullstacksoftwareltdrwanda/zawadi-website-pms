import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://zawa.rw'

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/media/'],
        disallow: ['/zawa/admin/', '/zawa/cms/', '/admin/', '/api/', '/newsletter/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
