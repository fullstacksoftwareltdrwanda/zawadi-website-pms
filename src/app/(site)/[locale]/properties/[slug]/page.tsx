import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Link } from '@/i18n/routing'
import { BedDouble, Bath, Maximize2, MapPin, Tag, Hash, Layers } from 'lucide-react'
import { Breadcrumbs } from '@/components/site/Breadcrumbs'
import { PropertyGallery } from '@/components/site/PropertyGallery'
import { StatusBadge } from '@/components/site/StatusBadge'
import { PriceBlock } from '@/components/site/PriceBlock'
import { FeeBlock } from '@/components/site/FeeBlock'
import { PropertyActions } from '@/components/site/PropertyActions'
import { FeatureIcon } from '@/components/site/FeatureIcon'
import { MapView } from '@/components/site/MapView'
import { DevelopmentCard } from '@/components/site/DevelopmentComponents'
import { PropertyCard } from '@/components/site/PropertyCard'
import { formatLocationText } from '@/lib/locations'
import { extractMediaSources } from '@/lib/media-utils'
import { toVirtualTourEmbedUrl } from '@/lib/validators'
import {
  getCachedPropertyBySlug,
  getCachedSettings,
  getCachedSimilarProperties,
} from '@/lib/cms-cache'
import {
  buildAlternates,
  buildPropertySeoTitle,
  buildRealEstateListingJsonLd,
  getSiteBaseUrl,
} from '@/lib/seo'

export const revalidate = 300

const TYPE_EN: Record<string, string> = {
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

const TYPE_FR: Record<string, string> = {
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

const FURNISHED_EN: Record<string, string> = {
  fully_furnished: 'Fully furnished',
  semi_furnished: 'Semi furnished',
  unfurnished: 'Unfurnished',
}

const FURNISHED_FR: Record<string, string> = {
  fully_furnished: 'Entièrement meublé',
  semi_furnished: 'Semi-meublé',
  unfurnished: 'Non meublé',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const isFr = locale === 'fr'
  const property = await getCachedPropertyBySlug(slug, isFr ? 'fr' : 'en')

  if (!property) {
    return {
      title: isFr ? 'Bien introuvable | ZAWADI HOMES' : 'Property not found | ZAWADI HOMES',
    }
  }

  const districtName =
    typeof property.district === 'object' ? (property.district as any)?.name || 'Kigali' : 'Kigali'
  const typeLabel = isFr
    ? TYPE_FR[property.propertyType] || property.propertyType
    : TYPE_EN[property.propertyType] || property.propertyType
  const titleStr =
    typeof property.title === 'string'
      ? property.title
      : (property.title as any)?.[locale] || (property.title as any)?.en || property.reference

  const seoTitle =
    property.seoTitle || buildPropertySeoTitle(titleStr, typeLabel, districtName, locale)
  const seoDesc =
    property.seoDescription ||
    (typeof property.description === 'string' ? property.description.slice(0, 155) : '')

  const cover = extractMediaSources(property.gallery?.[0]?.photo, titleStr)
  const ogImg = cover?.cardUrl || '/brand/og-default.png'
  const isNoIndex = property.status === 'sold' || property.status === 'occupied'

  return {
    title: seoTitle,
    description: seoDesc,
    alternates: buildAlternates(`/properties/${slug}`, `/biens/${slug}`, locale),
    robots: isNoIndex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      images: [{ url: ogImg, width: 960, alt: titleStr }],
    },
  }
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const [property, settings] = await Promise.all([
    getCachedPropertyBySlug(slug, loc),
    getCachedSettings(),
  ])
  if (!property) {
    notFound()
  }

  const rwfPerUsd = (settings as any)?.rwfPerUsd || 1400

  const locationText =
    (typeof property.locationText === 'string' && property.locationText.trim()) ||
    formatLocationText(property.district, property.sector)
  const districtName =
    typeof property.district === 'object' ? (property.district as any)?.name || 'Kigali' : 'Kigali'

  const allFeatures = Array.isArray(property.features)
    ? property.features.filter((f: any) => f && typeof f === 'object')
    : []
  const featureItems = allFeatures.filter((f: any) => !f.kind || f.kind === 'feature')
  const amenityItems = allFeatures.filter((f: any) => f.kind === 'amenity')
  const idealItems = allFeatures.filter((f: any) => f.kind === 'ideal_for')
  const furnishedLabel = property.furnished
    ? isFr
      ? FURNISHED_FR[property.furnished] || property.furnished
      : FURNISHED_EN[property.furnished] || property.furnished
    : ''
  const titleStr =
    typeof property.title === 'string'
      ? property.title
      : (property.title as any)?.[loc] || (property.title as any)?.en || property.reference

  const typeLabel = isFr
    ? TYPE_FR[property.propertyType] || property.propertyType
    : TYPE_EN[property.propertyType] || property.propertyType

  const categoryLabel =
    property.listingCategory === 'rent'
      ? isFr
        ? 'À louer'
        : 'For rent'
      : isFr
        ? 'À vendre'
        : 'For sale'

  const isUnavailable = property.status === 'sold' || property.status === 'occupied'
  const embedUrl = toVirtualTourEmbedUrl(property.virtualTourUrl)

  // Similar properties (same category & propertyType, excluding current, up to 3)
  const similarDocs = await getCachedSimilarProperties(
    property.listingCategory,
    property.propertyType,
    property.id,
    loc
  )

  const hasCoords =
    typeof property.latitude === 'number' && typeof property.longitude === 'number'
  const coverSource = extractMediaSources(property.gallery?.[0]?.photo, titleStr)
  const pageUrl = `${getSiteBaseUrl()}${isFr ? `/fr/biens/${slug}` : `/properties/${slug}`}`
  const jsonLd = buildRealEstateListingJsonLd({
    property,
    url: pageUrl,
    description: typeof property.description === 'string' ? property.description : titleStr,
    imageUrl: coverSource?.cardUrl ? `${getSiteBaseUrl()}${coverSource.cardUrl}` : undefined,
    locationText,
  })

  return (
    <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-8 md:py-12 pb-28 md:pb-14 space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: isFr ? 'Accueil' : 'Home', href: '/' },
          { label: isFr ? 'Biens' : 'Properties', href: '/properties' },
          { label: titleStr },
        ]}
      />

      {/* Unavailable notice for Sold or Occupied */}
      {isUnavailable && (
        <div className="bg-[#A63A2B]/8 border border-[#A63A2B]/35 rounded-[12px] p-5 text-ink space-y-1">
          <div className="font-display font-semibold text-base text-ink">
            {isFr ? "Ce bien n'est plus disponible" : 'This property is no longer available'}
          </div>
          <p className="text-sm text-muted">
            {isFr
              ? 'Consultez les biens similaires ci-dessous ou contactez-nous pour des options équivalentes.'
              : 'Browse similar properties below or contact us on WhatsApp for comparable listings.'}
          </p>
        </div>
      )}

      {/* Main 2-col layout (Gallery left, Sticky panel right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-7 space-y-10">
          <PropertyGallery
            gallery={(property.gallery as any[]) || []}
            altBase={
              isFr
                ? `Photo de ${titleStr} à ${districtName}`
                : `Photo of ${titleStr} in ${districtName}`
            }
            locale={locale}
          />

          {/* Description */}
          <section className="bg-surface border border-border rounded-[16px] p-6 sm:p-8 space-y-4">
            <h2 className="font-display font-semibold text-2xl text-primary">
              {isFr ? 'À propos de ce bien' : 'About this property'}
            </h2>
            <p className="text-ink leading-relaxed whitespace-pre-line">
              {typeof property.description === 'string'
                ? property.description
                : (property.description as any)?.[loc] || (property.description as any)?.en || ''}
            </p>
            {property.proximity && (
              <div className="pt-4 border-t border-border space-y-1">
                <h3 className="text-sm font-semibold text-primary">
                  {isFr ? 'À proximité' : 'Nearby'}
                </h3>
                <p className="text-sm text-muted leading-relaxed whitespace-pre-line">
                  {typeof property.proximity === 'string'
                    ? property.proximity
                    : (property.proximity as any)?.[loc] || (property.proximity as any)?.en || ''}
                </p>
              </div>
            )}
            {property.instagramUrl && (
              <div className="pt-2">
                <a
                  href={property.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  {isFr ? 'Voir la vidéo sur Instagram' : 'View on Instagram'}
                </a>
              </div>
            )}
          </section>

          {/* Features, Amenities & Ideal For */}
          {allFeatures.length > 0 && (
            <section className="bg-surface border border-border rounded-[16px] p-6 sm:p-8 space-y-6">
              {featureItems.length > 0 && (
                <div className="space-y-3">
                  <h2 className="font-display font-semibold text-2xl text-primary">
                    {isFr ? 'Caractéristiques' : 'Features'}
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {featureItems.map((feat: any, idx: number) => (
                      <div
                        key={feat.id || idx}
                        className="flex items-center gap-2.5 bg-canvas border border-border rounded-[10px] px-3.5 py-2.5 text-sm text-ink"
                      >
                        <FeatureIcon name={feat.icon} />
                        <span>{feat.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {amenityItems.length > 0 && (
                <div className="space-y-3">
                  <h2 className="font-display font-semibold text-2xl text-primary">
                    {isFr ? 'Équipements' : 'Amenities'}
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {amenityItems.map((feat: any, idx: number) => (
                      <div
                        key={feat.id || idx}
                        className="flex items-center gap-2.5 bg-canvas border border-border rounded-[10px] px-3.5 py-2.5 text-sm text-ink"
                      >
                        <FeatureIcon name={feat.icon} />
                        <span>{feat.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {idealItems.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-display font-semibold text-lg text-primary">
                    {isFr ? 'Idéal pour' : 'Ideal for'}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {idealItems.map((feat: any, idx: number) => (
                      <span
                        key={feat.id || idx}
                        className="px-3 py-1 rounded-[8px] bg-canvas border border-border text-sm text-ink"
                      >
                        {feat.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Virtual Tour Embed */}
          {embedUrl && (
            <section className="bg-surface border border-border rounded-[16px] p-6 sm:p-8 space-y-4">
              <h2 className="font-display font-semibold text-2xl text-primary">
                {isFr ? 'Visite virtuelle' : 'Virtual tour'}
              </h2>
              <div className="aspect-video w-full rounded-[12px] overflow-hidden border border-border bg-ink/5">
                <iframe
                  src={embedUrl}
                  title={isFr ? `Visite virtuelle de ${titleStr}` : `Virtual tour of ${titleStr}`}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; xr-spatial-tracking"
                  allowFullScreen
                />
              </div>
            </section>
          )}

          {/* Property Map */}
          {hasCoords && (
            <section className="space-y-4">
              <h2 className="font-display font-semibold text-2xl text-primary">
                {isFr ? 'Emplacement sur la carte' : 'Location on the map'}
              </h2>
              <MapView
                pins={[
                  {
                    id: property.id,
                    slug: property.slug,
                    reference: property.reference,
                    title: titleStr,
                    lat: property.latitude as number,
                    lng: property.longitude as number,
                    price: property.price,
                    currency: property.currency as any,
                    locationText,
                    thumbUrl: coverSource?.thumbUrl || null,
                  },
                ]}
                centreLat={property.latitude as number}
                centreLng={property.longitude as number}
                zoom={14}
                locale={locale}
                heightClass="h-[340px]"
              />
            </section>
          )}

          {/* Linked Development */}
          {property.development && typeof property.development === 'object' && (
            <section className="space-y-4">
              <h2 className="font-display font-semibold text-2xl text-primary">
                {isFr ? 'Fait partie du développement' : 'Part of development'}
              </h2>
              <DevelopmentCard development={property.development} locale={locale} />
            </section>
          )}
        </div>

        {/* Right sticky panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-surface border border-border rounded-[12px] p-6 space-y-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={property.status} locale={locale} />
              <span className="px-2.5 py-0.5 rounded-[6px] text-xs font-medium bg-canvas border border-border text-ink">
                {categoryLabel}
              </span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary leading-tight">
              {titleStr}
            </h1>
            <div className="flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="w-4 h-4 text-secondary shrink-0" strokeWidth={1.75} />
              <span>{locationText}</span>
            </div>
          </div>

          <PriceBlock
            price={property.price}
            currency={(property.currency as any) || 'RWF'}
            pricePeriod={property.pricePeriod || 'total'}
            rwfPerUsd={rwfPerUsd}
            locale={locale}
            size="lg"
          />

          {/* Key facts */}
          <dl className="grid grid-cols-2 gap-3 pt-2 border-t border-border text-sm">
            <div className="bg-canvas rounded-[10px] p-3">
              <dt className="text-xs text-muted flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-secondary" />
                <span>Type</span>
              </dt>
              <dd className="font-medium text-ink mt-0.5">{typeLabel}</dd>
            </div>
            <div className="bg-canvas rounded-[10px] p-3">
              <dt className="text-xs text-muted flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-secondary" />
                <span>{isFr ? 'Référence' : 'Reference'}</span>
              </dt>
              <dd className="font-mono font-medium text-ink mt-0.5">{property.reference}</dd>
            </div>
            {typeof property.plotSizeSqm === 'number' && property.plotSizeSqm > 0 && (
              <div
                className={`bg-canvas rounded-[10px] p-3 ${
                  property.propertyType === 'land' ? 'col-span-2' : 'col-span-2 sm:col-span-1'
                }`}
              >
                <dt className="text-xs text-muted flex items-center gap-1.5">
                  <Maximize2 className="w-3.5 h-3.5 text-secondary" />
                  <span>
                    {property.propertyType === 'land'
                      ? isFr
                        ? 'Superficie du terrain'
                        : 'Plot size'
                      : isFr
                        ? 'Surface'
                        : 'Floor area'}
                  </span>
                </dt>
                <dd className="font-medium text-ink mt-0.5">
                  {property.plotSizeSqm.toLocaleString()} m²
                </dd>
              </div>
            )}
            {['house', 'apartment', 'townhouse', 'semi_detached', 'studio'].includes(property.propertyType) && (
              <>
                {typeof property.bedrooms === 'number' && (
                  <div className="bg-canvas rounded-[10px] p-3">
                    <dt className="text-xs text-muted flex items-center gap-1.5">
                      <BedDouble className="w-3.5 h-3.5 text-secondary" />
                      <span>{isFr ? 'Chambres' : 'Bedrooms'}</span>
                    </dt>
                    <dd className="font-medium text-ink mt-0.5">{property.bedrooms}</dd>
                  </div>
                )}
                {typeof property.bathrooms === 'number' && (
                  <div className="bg-canvas rounded-[10px] p-3">
                    <dt className="text-xs text-muted flex items-center gap-1.5">
                      <Bath className="w-3.5 h-3.5 text-secondary" />
                      <span>{isFr ? 'Salles de bain' : 'Bathrooms'}</span>
                    </dt>
                    <dd className="font-medium text-ink mt-0.5">{property.bathrooms}</dd>
                  </div>
                )}
              </>
            )}
            {typeof property.buildSizeSqm === 'number' && property.buildSizeSqm > 0 && (
              <div className="bg-canvas rounded-[10px] p-3">
                <dt className="text-xs text-muted">{isFr ? 'Surface bâtie' : 'Build size'}</dt>
                <dd className="font-medium text-ink mt-0.5">
                  {property.buildSizeSqm.toLocaleString()} m²
                </dd>
              </div>
            )}
            {typeof property.parkingSpaces === 'number' && property.parkingSpaces > 0 && (
              <div className="bg-canvas rounded-[10px] p-3">
                <dt className="text-xs text-muted">{isFr ? 'Stationnement' : 'Parking'}</dt>
                <dd className="font-medium text-ink mt-0.5">{property.parkingSpaces}</dd>
              </div>
            )}
            {typeof property.floors === 'number' && property.floors > 0 && (
              <div className="bg-canvas rounded-[10px] p-3">
                <dt className="text-xs text-muted">{isFr ? 'Niveaux' : 'Floors'}</dt>
                <dd className="font-medium text-ink mt-0.5">{property.floors}</dd>
              </div>
            )}
            {typeof property.yearBuilt === 'number' && property.yearBuilt > 0 && (
              <div className="bg-canvas rounded-[10px] p-3">
                <dt className="text-xs text-muted">{isFr ? 'Année' : 'Year built'}</dt>
                <dd className="font-medium text-ink mt-0.5">{property.yearBuilt}</dd>
              </div>
            )}
            {furnishedLabel && (
              <div className="bg-canvas rounded-[10px] p-3">
                <dt className="text-xs text-muted">{isFr ? 'Mobilier' : 'Furnishing'}</dt>
                <dd className="font-medium text-ink mt-0.5">{furnishedLabel}</dd>
              </div>
            )}
            {property.views && (
              <div className="bg-canvas rounded-[10px] p-3">
                <dt className="text-xs text-muted">{isFr ? 'Vue' : 'Views'}</dt>
                <dd className="font-medium text-ink mt-0.5">{property.views}</dd>
              </div>
            )}
            {property.zoning && (
              <div className="bg-canvas rounded-[10px] p-3">
                <dt className="text-xs text-muted">{isFr ? 'Zonage' : 'Zoning'}</dt>
                <dd className="font-medium text-ink mt-0.5">{property.zoning}</dd>
              </div>
            )}
            {property.agent && typeof property.agent === 'object' && (
              <div className="bg-canvas rounded-[10px] p-3 col-span-2">
                <dt className="text-xs text-muted">{isFr ? 'Conseiller' : 'Listing agent'}</dt>
                <dd className="font-medium text-ink mt-0.5">
                  {(property.agent as any).name}
                  {(property.agent as any).role ? ` · ${(property.agent as any).role}` : ''}
                </dd>
              </div>
            )}
            {property.development && typeof property.development === 'object' && (
              <div className="bg-canvas rounded-[10px] p-3 col-span-2">
                <dt className="text-xs text-muted flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-secondary" />
                  <span>{isFr ? 'Projet' : 'Development'}</span>
                </dt>
                <dd className="mt-0.5">
                  <Link
                    href={{
                      pathname: '/developments/[slug]',
                      params: { slug: (property.development as any).slug },
                    } as any}
                    className="font-medium text-primary hover:underline"
                  >
                    {(property.development as any).name}
                  </Link>
                </dd>
              </div>
            )}
          </dl>

          <FeeBlock
            visitFee={property.visitFee}
            bookingFee={property.bookingFee}
            feeCurrency={(property.feeCurrency as any) || 'RWF'}
            locale={locale}
          />

          <PropertyActions
            propertyId={property.id}
            reference={property.reference}
            title={titleStr}
            locationText={locationText}
            whatsappNumber={(settings as any)?.whatsappNumber}
            callNumber={(settings as any)?.callNumber}
            emailAddress={(settings as any)?.email}
            visitTemplate={
              isFr ? (settings as any)?.visitTemplateFr : (settings as any)?.visitTemplateEn
            }
            bookingTemplate={
              isFr ? (settings as any)?.bookingTemplateFr : (settings as any)?.bookingTemplateEn
            }
            locale={locale}
            disabled={isUnavailable}
          />
        </aside>
      </div>

      {/* Similar Properties */}
      {similarDocs.length > 0 && (
        <section className="pt-6 border-t border-border space-y-6">
          <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
            {isFr ? 'Biens similaires' : 'Similar properties'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarDocs.map((sim: any) => (
              <PropertyCard
                key={String(sim.id)}
                property={sim}
                locale={locale}
                rwfPerUsd={rwfPerUsd}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
