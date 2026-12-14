import type { Metadata } from 'next'

export function getSiteBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://zawa.rw').replace(/\/$/, '')
}

export function buildAlternates(enPath: string, frPath: string, locale: string): Metadata['alternates'] {
  const base = getSiteBaseUrl()
  const cleanEn = enPath === '/' ? '' : enPath
  const cleanFr = frPath === '/' ? '' : frPath

  const enUrl = `${base}${cleanEn}`
  const frUrl = `${base}/fr${cleanFr}`

  return {
    canonical: locale === 'fr' ? frUrl : enUrl,
    languages: {
      en: enUrl,
      fr: frUrl,
      'x-default': enUrl,
    },
  }
}

export function buildPropertySeoTitle(
  title: string,
  propertyTypeLabel: string,
  districtName: string,
  locale: string = 'en'
): string {
  const prep = locale === 'fr' ? 'à' : 'in'
  return `${title} · ${propertyTypeLabel} ${prep} ${districtName} | ZAWADI HOMES`
}

export function buildRealEstateAgentJsonLd(settings: any) {
  const base = getSiteBaseUrl()
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: settings?.name || 'ZAWADI HOMES',
    description: settings?.taglineEn || 'Beyond Property. Building Legacy.',
    url: base,
    email: settings?.email || 'info@zawa.rw',
    telephone: settings?.callNumber || '+250 788 211 515',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Kigali',
      addressCountry: 'RW',
      streetAddress: settings?.addressText || 'Kigali, Rwanda',
    },
  }
}

export function buildRealEstateListingJsonLd({
  property,
  url,
  description,
  imageUrl,
  locationText,
}: {
  property: any
  url: string
  description: string
  imageUrl?: string
  locationText: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description,
    url,
    ...(imageUrl ? { image: imageUrl } : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: locationText,
      addressCountry: 'RW',
    },
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: property.currency || 'RWF',
      availability:
        property.status === 'available' || property.status === 'under_construction'
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  }
}
