import React from 'react'
import type { Metadata } from 'next'
import { PropertiesBrowser } from '@/components/site/PropertiesBrowser'
import { ArchitecturalBackdrop } from '@/components/site/ArchitecturalBackdrop'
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
      <section className="relative overflow-hidden bg-gradient-to-br from-[#082430] via-[#0F3B4C] to-[#154A5E] text-white border-b border-border py-12 md:py-14">
        <ArchitecturalBackdrop
          variant="villa"
          className="absolute inset-y-0 right-0 w-full md:w-2/3 opacity-20 mix-blend-luminosity"
          imgClassName="object-cover object-right"
        />
        <div
          aria-hidden="true"
          className="arch-grid-dark absolute inset-0 opacity-50 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#082430]/92 via-[#0F3B4C]/85 to-[#0F3B4C]/65"
        />
        <div className="relative z-10 max-w-[1200px] mx-auto px-6 lg:px-10 space-y-2.5">
          <div className="w-10 h-1 rounded-full bg-[#C9A66B]" aria-hidden="true" />
          <h1 className="font-display font-bold text-3xl md:text-5xl text-white">
            {isFr ? 'Biens immobiliers' : 'Properties'}
          </h1>
          <p className="text-white/85 max-w-2xl">
            {isFr
              ? 'Parcourez nos biens disponibles à la vente et à la location à Kigali et dans tout le Rwanda.'
              : 'Explore villas, apartments, commercial spaces, and land across Kigali and Rwanda.'}
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-10 md:py-12">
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
