import React from 'react'
import { Link } from '@/i18n/routing'
import { BedDouble, Bath, Maximize2, MapPin, ArrowUpRight } from 'lucide-react'
import { PropertyCardMedia } from './PropertyCardMedia'
import { PriceBlock } from './PriceBlock'
import { formatLocationText } from '@/lib/locations'
import { cn } from '@/lib/cn'

const TYPE_LABELS_EN: Record<string, string> = {
  house: 'House',
  apartment: 'Apartment',
  studio: 'Studio',
  office: 'Office',
  commercial: 'Commercial store',
  land: 'Land',
}

const TYPE_LABELS_FR: Record<string, string> = {
  house: 'Maison',
  apartment: 'Appartement',
  studio: 'Studio',
  office: 'Bureau',
  commercial: 'Local commercial',
  land: 'Terrain',
}

export function PropertyCard({
  property,
  locale = 'en',
  rwfPerUsd = 1400,
}: {
  property: any
  locale?: string
  rwfPerUsd?: number
}) {
  const isFr = locale === 'fr'
  const locationText = formatLocationText(property.district, property.sector)
  const districtName =
    typeof property.district === 'object' ? property.district?.name || 'Kigali' : 'Kigali'
  const titleStr =
    typeof property.title === 'string'
      ? property.title
      : property.title?.[locale] || property.title?.en || property.reference

  const altFallback = isFr
    ? `Photo de ${titleStr} à ${districtName}`
    : `Photo of ${titleStr} in ${districtName}`

  const isUnavailable = property.status === 'sold' || property.status === 'occupied'
  const categoryLabel =
    property.listingCategory === 'rent'
      ? isFr
        ? 'À louer'
        : 'For rent'
      : isFr
        ? 'À vendre'
        : 'For sale'
  const typeLabel = isFr
    ? TYPE_LABELS_FR[property.propertyType] || property.propertyType
    : TYPE_LABELS_EN[property.propertyType] || property.propertyType

  const detailHref = { pathname: '/properties/[slug]', params: { slug: property.slug } } as any

  return (
    <article
      className={cn(
        'group flex flex-col rounded-[20px] border border-border bg-surface shadow-[0_6px_22px_rgba(10,42,54,0.05)] hover:border-primary/45 hover:shadow-[0_20px_44px_rgba(10,42,54,0.11)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden',
        isUnavailable && 'opacity-80'
      )}
    >
      <PropertyCardMedia
        gallery={property.gallery || []}
        href={detailHref}
        altFallback={altFallback}
        status={property.status}
        categoryLabel={categoryLabel}
        locale={locale}
        isUnavailable={isUnavailable}
      />

      <Link href={detailHref} className="flex-1 flex flex-col justify-between p-5 sm:p-6 space-y-4">
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-muted">
              <span className="font-semibold uppercase tracking-[0.08em] text-secondary">
                {typeLabel}
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-canvas border border-border">
                {property.reference}
              </span>
            </div>

            <h3 className="font-display font-semibold text-lg sm:text-[19px] text-ink group-hover:text-primary transition-colors line-clamp-2 leading-snug">
              {titleStr}
            </h3>

            <div className="flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="w-4 h-4 shrink-0 text-secondary" aria-hidden="true" />
              <span className="truncate">{locationText}</span>
            </div>
          </div>

          <PriceBlock
            price={property.price}
            currency={property.currency || 'RWF'}
            pricePeriod={property.pricePeriod || 'total'}
            rwfPerUsd={rwfPerUsd}
            locale={locale}
          />
        </div>

        <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs font-medium text-ink/85">
            {['house', 'apartment', 'studio'].includes(property.propertyType) && (
              <>
                {typeof property.bedrooms === 'number' && (
                  <span className="inline-flex items-center gap-1.5">
                    <BedDouble className="w-4 h-4 text-secondary" aria-hidden="true" />
                    {property.bedrooms} {isFr ? 'ch.' : 'beds'}
                  </span>
                )}
                {typeof property.bathrooms === 'number' && (
                  <span className="inline-flex items-center gap-1.5">
                    <Bath className="w-4 h-4 text-secondary" aria-hidden="true" />
                    {property.bathrooms} {isFr ? 'sdb.' : 'baths'}
                  </span>
                )}
              </>
            )}
            {typeof property.plotSizeSqm === 'number' && property.plotSizeSqm > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Maximize2 className="w-4 h-4 text-secondary" aria-hidden="true" />
                {property.plotSizeSqm.toLocaleString()} m²
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary shrink-0 group-hover:translate-x-0.5 transition-transform">
            <span>{isFr ? 'Détails' : 'View'}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  )
}
