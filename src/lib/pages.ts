import type { Metadata } from 'next'
import type { Payload } from 'payload'
import { extractMediaSources } from './media-utils'
import { buildAlternates } from './seo'

export async function fetchPublishedPage(
  payload: Payload,
  slugs: string[],
  locale: 'en' | 'fr'
) {
  const res = await payload.find({
    collection: 'pages',
    where: {
      and: [{ slug: { in: slugs } }, { _status: { equals: 'published' } }],
    },
    depth: 2,
    limit: 1,
    locale,
    fallbackLocale: 'en',
  })
  return res.docs[0] || null
}

export function buildCmsPageMetadata({
  page,
  settings,
  defaultTitle,
  defaultDescription,
  enPath,
  frPath,
  locale,
}: {
  page: any
  settings?: any
  defaultTitle: string
  defaultDescription: string
  enPath: string
  frPath: string
  locale: string
}): Metadata {
  const title = page?.seoTitle || defaultTitle || settings?.defaultTitle
  const description = page?.seoDescription || defaultDescription || settings?.defaultDescription
  const globalOg = extractMediaSources(settings?.defaultOgImage, title)
  const ogImage = globalOg?.cardUrl || '/brand/og-default.png'

  return {
    title,
    description,
    alternates: buildAlternates(enPath, frPath, locale),
    openGraph: {
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
  }
}
