import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Calendar, Layers, MapPin, MessageCircle } from 'lucide-react'
import { Breadcrumbs } from '@/components/site/Breadcrumbs'
import { ResponsiveImage } from '@/components/site/ResponsiveImage'
import { ProgressBar, Timeline } from '@/components/site/DevelopmentComponents'
import { PropertyCard } from '@/components/site/PropertyCard'
import { formatLocationText } from '@/lib/locations'
import { buildAlternates } from '@/lib/seo'
import { extractMediaSources } from '@/lib/media-utils'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'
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
  const whatsappUrl = getGenericWhatsAppUrl((settings as any)?.whatsappNumber, locale)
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
        <div className="lg:col-span-7 aspect-[16/10] rounded-[20px] overflow-hidden border border-border shadow-md">
          <ResponsiveImage
            media={development.cover}
            altFallback={development.name}
            priority
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="w-full h-full"
          />
        </div>

        <div className="lg:col-span-5 bg-surface border border-border rounded-[20px] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#082430] text-white text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#C9A66B]" aria-hidden="true" />
              <span>{isFr ? 'Projet en cours' : 'Property in progress'}</span>
            </span>
            <h1 className="font-display font-bold text-3xl text-primary leading-tight">
              {development.name}
            </h1>
            <div className="flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="w-4 h-4 text-secondary" aria-hidden="true" />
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
              <Calendar className="w-4 h-4 text-secondary" aria-hidden="true" />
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
            <p className="text-ink text-sm sm:text-[15px] leading-relaxed whitespace-pre-line pt-3 border-t border-border">
              {development.description}
            </p>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-primary text-white px-6 rounded-[10px] text-[15px] font-medium hover:bg-[#0b2d3a] shadow-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#C9A66B]" aria-hidden="true" />
            <span>
              {isFr ? 'Demander le dossier & disponibilités' : 'Inquire about units on WhatsApp'}
            </span>
          </a>
        </div>
      </div>

      {/* Available units highlighted directly under overview */}
      {linkedDocs.length > 0 && (
        <section className="pt-6 border-t border-border space-y-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-secondary">
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>{isFr ? 'Unités disponibles' : 'Floor plans & unit configurations'}</span>
            </div>
            <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
              {isFr ? 'Unités dans ce développement' : 'Available units in this development'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {linkedDocs.map((p: any) => (
              <PropertyCard key={String(p.id)} property={p} locale={locale} rwfPerUsd={rwfPerUsd} />
            ))}
          </div>
        </section>
      )}

      {/* Interior design & progress milestones timeline */}
      <section className="pt-6 border-t border-border space-y-6">
        <div className="space-y-1">
          <div className="w-10 h-1 rounded-full bg-[#C9A66B]" aria-hidden="true" />
          <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
            {isFr ? 'Design intérieur & étapes du projet' : 'Interior design & progress updates'}
          </h2>
        </div>
        <Timeline
          updates={development.updates || []}
          locale={locale}
          altPrefix={development.name}
        />
      </section>
    </div>
  )
}
