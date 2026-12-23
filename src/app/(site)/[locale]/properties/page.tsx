import React from 'react'
import type { Metadata } from 'next'
import { PropertiesBrowser } from '@/components/site/PropertiesBrowser'
import { buildAlternates } from '@/lib/seo'
import { formatLocationText } from '@/lib/locations'
import { extractMediaSources } from '@/lib/media-utils'
import type { MapPinItem } from '@/components/site/MapView'
import {
  getCachedDistricts,
  getCachedPropertiesSearch,
  getCachedSettings,
} from '@/lib/cms-cache'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isFr = locale === 'fr'
  return {
    title: isFr ? 'Biens immobiliers | ZAWADI HOMES' : 'Properties | ZAWADI HOMES',
    description: isFr
      ? 'Recherchez maisons, appartements, studios, bureaux et terrains à Kigali et partout au Rwanda.'
      : 'Search houses, apartments, studios, offices, and land in Kigali and across Rwanda.',
    alternates: buildAlternates('/properties', '/biens', locale),
  }
}

export default async function PropertiesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const { locale } = await params
  const spObj = await searchParams
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const page = Math.max(1, Number.parseInt(spObj?.page || '1', 10) || 1)
  const sortParam = spObj?.sort || 'featured'

  let districts: any[] = []
  let items: any[] = []
  let totalDocs = 0
  let totalPages = 1
  let mapPins: MapPinItem[] = []
  let rwfPerUsd = 1400

  try {
    const [distDocs, propsRes, settings] = await Promise.all([
      getCachedDistricts(),
      getCachedPropertiesSearch({
        locale: loc,
        category: spObj?.category,
        type: spObj?.type,
        district: spObj?.district,
        sector: spObj?.sector,
        maxPriceRwf: spObj?.maxPriceRwf,
        status: spObj?.status,
        beds: spObj?.beds,
        baths: spObj?.baths,
        ref: spObj?.ref,
        sort: sortParam,
        page,
        limit: 12,
      }),
      getCachedSettings(),
    ])

    districts = distDocs
    items = propsRes.docs
    totalDocs = propsRes.totalDocs
    totalPages = propsRes.totalPages
    rwfPerUsd = (settings as any)?.rwfPerUsd || 1400

    mapPins = propsRes.docs
      .filter((d: any) => typeof d.latitude === 'number' && typeof d.longitude === 'number')
      .map((d: any) => {
        const media = extractMediaSources(d.gallery?.[0]?.photo, d.title)
        return {
          id: d.id,
          slug: d.slug,
          reference: d.reference,
          title: d.title,
          lat: d.latitude,
          lng: d.longitude,
          price: d.price,
          currency: d.currency,
          pricePeriod: d.pricePeriod,
          category: d.listingCategory,
          locationText: formatLocationText(d.district, d.sector),
          thumbUrl: media?.thumbUrl || null,
        }
      })
  } catch {
    // Clean empty fallback
  }

  return (
    <div>
      <section className="bg-[#0A2A3B] text-white border-b border-[#12364A] py-10 md:py-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <h1 className="font-display font-bold text-3xl md:text-4xl text-white">
            {isFr ? 'Biens immobiliers' : 'Properties'}
          </h1>
          <p className="text-[#D4E1E8] max-w-2xl text-sm sm:text-base">
            {isFr
              ? 'Maisons, appartements, espaces commerciaux et terrains à Kigali et partout au Rwanda.'
              : 'Houses, apartments, commercial spaces, and land across Kigali and Rwanda.'}
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <PropertiesBrowser
          locale={locale}
          districts={districts}
          initialItems={items}
          initialTotalDocs={totalDocs}
          initialTotalPages={totalPages}
          initialPage={page}
          initialFilters={{
            category: spObj?.category || 'all',
            type: spObj?.type || 'all',
            district: spObj?.district || 'all',
            sector: spObj?.sector || 'all',
            maxPriceRwf: spObj?.maxPriceRwf || '',
            status: spObj?.status || '',
            sort: sortParam,
          }}
          initialMapPins={mapPins}
          rwfPerUsd={rwfPerUsd}
        />
      </div>
    </div>
  )
}
