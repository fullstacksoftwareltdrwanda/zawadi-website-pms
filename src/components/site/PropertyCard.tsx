import React from 'react'
import { Link } from '@/i18n/routing'
import { BedDouble, Bath, Maximize2, MapPin } from 'lucide-react'
import { ResponsiveImage } from './ResponsiveImage'
import { StatusBadge } from './StatusBadge'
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
  const coverMedia = property.gallery?.[0]?.photo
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

  return (
    <Link
      href={{ pathname: '/properties/[slug]', params: { slug: property.slug } } as any}
      className={cn(
        'group block rounded-[18px] border border-border bg-surface shadow-sm hover:border-primary/40 hover:shadow-[0_16px_36px_rgba(15,59,76,0.10)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden',
        isUnavailable && 'opacity-75'
      )}
    >
      <div className="relative aspect-[16/10] w-full bg-canvas overflow-hidden">
        <ResponsiveImage
          media={coverMedia}
          altFallback={altFallback}
          className="w-full h-full rounded-none border-0"
          imgClassName="group-hover:scale-[1.03] transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <StatusBadge status={property.status} locale={locale} />
        </div>
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-medium bg-surface/92 backdrop-blur-sm text-ink border border-border/80 shadow-sm">
          {categoryLabel}
        </span>
      </div>

      <div className="p-5 space-y-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs text-muted">
            <span>{typeLabel}</span>
            <span className="font-mono">{property.reference}</span>
          </div>
          <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition-colors line-clamp-1">
            {titleStr}
          </h3>
          <div className="flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="w-4 h-4 shrink-0 text-secondary" />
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

        <div className="pt-2 border-t border-border flex flex-wrap items-center gap-4 text-xs text-muted">
          {['house', 'apartment', 'studio'].includes(property.propertyType) && (
            <>
              {typeof property.bedrooms === 'number' && (
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="w-4 h-4 text-secondary" />
                  {property.bedrooms} {isFr ? 'ch.' : 'beds'}
                </span>
              )}
              {typeof property.bathrooms === 'number' && (
                <span className="inline-flex items-center gap-1.5">
                  <Bath className="w-4 h-4 text-secondary" />
                  {property.bathrooms} {isFr ? 'sdb.' : 'baths'}
                </span>
              )}
            </>
          )}
          {property.propertyType === 'land' && typeof property.plotSizeSqm === 'number' && (
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="w-4 h-4 text-secondary" />
              {property.plotSizeSqm.toLocaleString()} m²
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
