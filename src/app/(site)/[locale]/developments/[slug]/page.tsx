import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Calendar, MapPin } from 'lucide-react'
import { Breadcrumbs } from '@/components/site/Breadcrumbs'
import { ResponsiveImage } from '@/components/site/ResponsiveImage'
import { ProgressBar, Timeline } from '@/components/site/DevelopmentComponents'
import { PropertyCard } from '@/components/site/PropertyCard'
import { formatLocationText } from '@/lib/locations'
import { buildAlternates } from '@/lib/seo'
import { extractMediaSources } from '@/lib/media-utils'
import {
  getCachedDevelopmentBySlug,
  getCachedDevelopmentProperties,
  getCachedSettings,
} from '@/lib/cms-cache'

export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const loc = locale === 'fr' ? 'fr' : 'en'
  const development = await getCachedDevelopmentBySlug(slug, loc)
  if (!development) {
    return { title: 'Development not found | ZAWADI HOMES' }
  }
  const cover = extractMediaSources(development.cover, development.name)
  return {
    title: `${development.name} | ZAWADI HOMES`,
    description: development.description || development.name,
    alternates: buildAlternates(`/developments/${slug}`, `/developpements/${slug}`, locale),
    openGraph: {
      title: `${development.name} | ZAWADI HOMES`,
      description: development.description || development.name,
      images: [{ url: cover?.cardUrl || '/brand/og-default.png', width: 960, alt: development.name }],
    },
  }
}

export default async function DevelopmentDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const development = await getCachedDevelopmentBySlug(slug, loc)
  if (!development) {
    notFound()
  }

  const [linkedDocs, settings] = await Promise.all([
    getCachedDevelopmentProperties(development.id, loc),
    getCachedSettings(),
  ])

  const rwfPerUsd = (settings as any)?.rwfPerUsd || 1400
  const locationText = formatLocationText(development.district, development.sector)

  return (
    <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-10 space-y-12">
      <Breadcrumbs
        items={[
          { label: isFr ? 'Accueil' : 'Home', href: '/' },
          { label: isFr ? 'Développements' : 'Developments', href: '/developments' },
          { label: development.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 aspect-[16/10] rounded-[16px] overflow-hidden border border-border">
          <ResponsiveImage
            media={development.cover}
            altFallback={development.name}
            priority
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="w-full h-full"
          />
        </div>

        <div className="lg:col-span-5 bg-surface border border-border rounded-[16px] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <h1 className="font-display font-bold text-3xl text-primary leading-tight">
              {development.name}
            </h1>
            <div className="flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="w-4 h-4 text-secondary" />
              <span>{locationText}</span>
            </div>
          </div>

          <ProgressBar
            percent={development.progressPercent || 0}
            stage={development.progressStage || 'planning'}
            locale={locale}
          />

          {development.expectedCompletion && (
            <div className="flex items-center gap-2 text-sm text-muted">
              <Calendar className="w-4 h-4 text-secondary" />
              <span>
                {isFr ? 'Livraison prévue :' : 'Expected completion:'}{' '}
                <strong className="text-ink">
                  {new Date(development.expectedCompletion).toLocaleDateString(
                    isFr ? 'fr-FR' : 'en-GB',
                    { month: 'long', year: 'numeric' }
                  )}
                </strong>
              </span>
            </div>
          )}

          {development.description && (
            <p className="text-ink text-sm leading-relaxed whitespace-pre-line pt-2 border-t border-border">
              {development.description}
            </p>
          )}
        </div>
      </div>

      {/* Updates timeline */}
      <section className="space-y-6 max-w-3xl">
        <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
          {isFr ? "Mises à jour d'avancement" : 'Progress updates'}
        </h2>
        <Timeline
          updates={development.updates || []}
          locale={locale}
          altPrefix={development.name}
        />
      </section>

      {/* Linked properties */}
      {linkedDocs.length > 0 && (
        <section className="pt-6 border-t border-border space-y-6">
          <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
            {isFr ? 'Biens dans ce développement' : 'Available units in this development'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {linkedDocs.map((p: any) => (
              <PropertyCard key={String(p.id)} property={p} locale={locale} rwfPerUsd={rwfPerUsd} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
