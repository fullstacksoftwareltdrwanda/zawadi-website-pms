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
  townhouse: 'Townhouse',
  semi_detached: 'Semi detached',
  studio: 'Studio',
  office: 'Office',
  retail: 'Retail',
  commercial: 'Commercial store',
  industrial: 'Industrial',
  land: 'Land',
}

const TYPE_LABELS_FR: Record<string, string> = {
  house: 'Maison',
  apartment: 'Appartement',
  townhouse: 'Maison de ville',
  semi_detached: 'Jumelée',
  studio: 'Studio',
  office: 'Bureau',
  retail: 'Commerce',
  commercial: 'Local commercial',
  industrial: 'Industriel',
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
  const locationText =
    (typeof property.locationText === 'string' && property.locationText.trim()) ||
    formatLocationText(property.district, property.sector)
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
        'group flex flex-col rounded-[12px] border border-border bg-surface hover:border-primary/45 transition-colors duration-150 overflow-hidden',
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

      <Link href={detailHref} className="flex-1 flex flex-col justify-between p-5 space-y-4">
        <div className="space-y-2.5">
          {/* Price first */}
          <PriceBlock
            price={property.price}
            currency={property.currency || 'RWF'}
            pricePeriod={property.pricePeriod || 'total'}
            rwfPerUsd={rwfPerUsd}
            locale={locale}
          />

          <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition-colors duration-150 line-clamp-2 leading-snug">
            {titleStr}
          </h3>

          {/* Location + Type */}
          <div className="flex items-center justify-between gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-secondary" strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate">{locationText}</span>
            </span>
            <span className="font-medium text-secondary shrink-0">{typeLabel}</span>
          </div>
        </div>

        {/* Bedrooms, Bathrooms, Plot size & Reference */}
        <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs font-medium text-ink/85">
            {['house', 'apartment', 'townhouse', 'semi_detached', 'studio'].includes(property.propertyType) && (
              <>
                {typeof property.bedrooms === 'number' && (
                  <span className="inline-flex items-center gap-1.5">
                    <BedDouble className="w-4 h-4 text-secondary" strokeWidth={1.75} aria-hidden="true" />
                    {property.bedrooms} {isFr ? 'ch.' : 'beds'}
                  </span>
                )}
                {typeof property.bathrooms === 'number' && (
                  <span className="inline-flex items-center gap-1.5">
                    <Bath className="w-4 h-4 text-secondary" strokeWidth={1.75} aria-hidden="true" />
                    {property.bathrooms} {isFr ? 'sdb.' : 'baths'}
                  </span>
                )}
              </>
            )}
            {typeof property.plotSizeSqm === 'number' && property.plotSizeSqm > 0 && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Maximize2 className="w-4 h-4 text-secondary" strokeWidth={1.75} aria-hidden="true" />
                {property.plotSizeSqm.toLocaleString()} m²
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary shrink-0">
            <span>{property.reference}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  )
}
