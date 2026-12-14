import React from 'react'
import type { Metadata } from 'next'
import { Link } from '@/i18n/routing'
import { ArrowRight, Building2, Home, KeyRound, Maximize2, MessageCircle, ShieldCheck } from 'lucide-react'
import { HomeSearch } from '@/components/site/HomeSearch'
import { NewsletterForm } from '@/components/site/NewsletterForm'
import { PropertyCard } from '@/components/site/PropertyCard'
import { DevelopmentCard } from '@/components/site/DevelopmentComponents'
import { ServiceCard, TestimonialCard } from '@/components/site/ContentCards'
import { MotionReveal } from '@/components/site/MotionReveal'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { ArchitecturalBackdrop } from '@/components/site/ArchitecturalBackdrop'
import { buildRealEstateAgentJsonLd } from '@/lib/seo'
import { buildCmsPageMetadata } from '@/lib/pages'
import { formatOpeningHoursSummary } from '@/lib/hours'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'
import {
  getCachedDevelopments,
  getCachedDistricts,
  getCachedFeaturedProperties,
  getCachedPublishedPage,
  getCachedServices,
  getCachedSettings,
  getCachedTestimonials,
} from '@/lib/cms-cache'

export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'
  const [page, settings] = await Promise.all([
    getCachedPublishedPage(['home'], loc),
    getCachedSettings(),
  ])

  return buildCmsPageMetadata({
    page,
    settings,
    defaultTitle: isFr
      ? 'ZAWADI HOMES · Au-delà de la propriété. Bâtir un héritage.'
      : 'ZAWADI HOMES · Properties in Kigali and Rwanda',
    defaultDescription: isFr
      ? 'Maisons, appartements, terrains et investissements à Kigali et partout au Rwanda, avec des conseils clairs de la première visite à la remise des clés.'
      : 'Houses, apartments, land, and investments in Kigali and across Rwanda, with clear advice from the first visit to the final key.',
    enPath: '/',
    frPath: '/',
    locale,
  })
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const [
    settings,
    homePage,
    districts,
    featuredProperties,
    services,
    developments,
    testimonials,
  ] = await Promise.all([
    getCachedSettings(),
    getCachedPublishedPage(['home'], loc),
    getCachedDistricts(),
    getCachedFeaturedProperties(loc, 6, '-featured,-createdAt'),
    getCachedServices(loc, 6),
    getCachedDevelopments(loc, 3),
    getCachedTestimonials(loc, 6),
  ])

  const rwfPerUsd = settings?.rwfPerUsd || 1400
  const whatsappUrl = getGenericWhatsAppUrl(settings?.whatsappNumber, locale)
  const callNumber = settings?.callNumber || '+250 788 211 515'
  const email = settings?.email || 'info@zawa.rw'
  const hoursSummary = formatOpeningHoursSummary(settings?.openingHours, locale)
  const jsonLd = buildRealEstateAgentJsonLd(settings)

  if (homePage && Array.isArray(homePage.layout) && homePage.layout.length > 0) {
    return (
      <div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <RenderBlocks
          blocks={homePage.layout}
          locale={locale}
          districts={districts}
          injectHomeSearchAfterFirstHero
        />
      </div>
    )
  }

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Hero + 2. Quick Search (architectural backdrop with glass search dock) */}
      <section className="relative overflow-hidden bg-canvas pt-12 pb-16 md:pt-20 md:pb-24 border-b border-border/70">
        <ArchitecturalBackdrop
          variant="villa"
          priority
          className="absolute inset-0 w-full h-full"
          imgClassName="object-cover object-[72%_65%] sm:object-[78%_55%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#F6F7F5]/95 via-[#F6F7F5]/82 to-[#F6F7F5]/95 md:bg-[linear-gradient(95deg,rgba(246,247,245,0.97)_0%,rgba(246,247,245,0.88)_44%,rgba(246,247,245,0.28)_76%,rgba(246,247,245,0.12)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F6F7F5] via-[#F6F7F5]/75 to-transparent"
        />

        <div className="relative z-10 max-w-[1200px] mx-auto px-6 lg:px-10 space-y-12">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-surface/90 backdrop-blur-sm border border-border px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm">
              <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
              <span>Kigali &amp; Rwanda · ZAWADI HOMES</span>
            </div>
            <h1 className="font-display font-bold tracking-[-0.02em] text-4xl sm:text-5xl md:text-[56px] text-primary leading-[1.06]">
              {isFr
                ? settings?.taglineFr || 'Au-delà de la propriété. Bâtir un héritage.'
                : settings?.taglineEn || 'Beyond Property. Building Legacy.'}
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-ink/80 leading-relaxed">
              {isFr
                ? 'Maisons, appartements, terrains et investissements à Kigali et partout au Rwanda, avec des conseils clairs de la première visite à la remise des clés.'
                : 'Houses, apartments, land, and investments in Kigali and across Rwanda, with clear advice from the first visit to the final key.'}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/properties"
                className="min-h-[48px] inline-flex items-center gap-2 bg-primary text-white px-7 py-3 rounded-[10px] text-[15px] font-medium hover:bg-[#0b2d3a] shadow-sm hover:shadow-md transition-all"
              >
                <span>{isFr ? 'Voir les biens' : 'Browse properties'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] inline-flex items-center gap-2 bg-surface/92 backdrop-blur-sm border border-primary/80 text-primary px-6 py-3 rounded-[10px] text-[15px] font-medium hover:bg-surface transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-accent" aria-hidden="true" />
                <span>{isFr ? 'Écrivez-nous sur WhatsApp' : 'Message us on WhatsApp'}</span>
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <HomeSearch locale={locale} districts={districts} />
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-ink/80 px-1">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
                {isFr ? 'Biens vérifiés à Kigali et au Rwanda' : 'Verified listings in Kigali and Rwanda'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
                {isFr ? 'Frais de visite et de réservation clairs' : 'Upfront visit and booking fee terms'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary" aria-hidden="true" />
                {isFr ? 'Conseils directs sur WhatsApp' : 'Direct advice on WhatsApp'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured properties (hidden if none, Section 9.3) */}
      {featuredProperties.length > 0 && (
        <section className="bg-surface py-16 border-y border-border">
          <div className="max-w-[1200px] mx-auto px-6 lg:px-10 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display font-semibold text-2xl md:text-4xl text-primary">
                  {isFr ? 'Biens en vedette' : 'Featured properties'}
                </h2>
                <p className="text-sm text-muted">
                  {isFr
                    ? 'Sélection actuelle à Kigali et à travers le Rwanda.'
                    : 'Current selection in Kigali and across Rwanda.'}
                </p>
              </div>
              <Link href="/properties" className="text-sm font-medium text-primary hover:underline">
                {isFr ? 'Voir tous les biens →' : 'Browse all properties →'}
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProperties.map((prop) => (
                <PropertyCard
                  key={String(prop.id)}
                  property={prop}
                  locale={locale}
                  rwfPerUsd={rwfPerUsd}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Category Tiles */}
      <section className="bg-canvas py-16">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
          <MotionReveal>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <Link
                href={{ pathname: '/properties', query: { category: 'sale' } } as any}
                className="group p-6 bg-surface rounded-[16px] border border-border shadow-sm hover:border-primary/40 hover:shadow-[0_14px_32px_rgba(15,59,76,0.09)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-[12px] bg-primary/8 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <Home className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition-colors">
                    {isFr ? 'À vendre' : 'For sale'}
                  </h3>
                  <p className="text-xs text-muted mt-1">
                    {isFr ? 'Maisons et appartements' : 'Houses and apartments'}
                  </p>
                </div>
              </Link>
              <Link
                href={{ pathname: '/properties', query: { category: 'rent' } } as any}
                className="group p-6 bg-surface rounded-[16px] border border-border shadow-sm hover:border-primary/40 hover:shadow-[0_14px_32px_rgba(15,59,76,0.09)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-[12px] bg-primary/8 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <KeyRound className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition-colors">
                    {isFr ? 'À louer' : 'For rent'}
                  </h3>
                  <p className="text-xs text-muted mt-1">
                    {isFr ? 'Résidentiel et commercial' : 'Residential and commercial'}
                  </p>
                </div>
              </Link>
              <Link
                href={{ pathname: '/properties', query: { type: 'land' } } as any}
                className="group p-6 bg-surface rounded-[16px] border border-border shadow-sm hover:border-primary/40 hover:shadow-[0_14px_32px_rgba(15,59,76,0.09)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-[12px] bg-primary/8 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <Maximize2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition-colors">
                    {isFr ? 'Terrains' : 'Land'}
                  </h3>
                  <p className="text-xs text-muted mt-1">
                    {isFr ? 'Parcelles évaluées' : 'Evaluated plots'}
                  </p>
                </div>
              </Link>
              <Link
                href="/developments"
                className="group p-6 bg-surface rounded-[16px] border border-border shadow-sm hover:border-primary/40 hover:shadow-[0_14px_32px_rgba(15,59,76,0.09)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-[12px] bg-primary/8 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <Building2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition-colors">
                    {isFr ? 'Développements' : 'Developments'}
                  </h3>
                  <p className="text-xs text-muted mt-1">
                    {isFr ? 'Nouveaux projets' : 'Projects under construction'}
                  </p>
                </div>
              </Link>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 5. Services summary */}
      <section className="bg-surface py-16 border-y border-border">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display font-semibold text-2xl md:text-4xl text-primary">
                {isFr ? 'Nos services' : 'Our services'}
              </h2>
              <p className="text-sm text-muted">
                {isFr
                  ? 'Des conseils honnêtes et attentifs à chaque étape de votre projet immobilier.'
                  : 'Honest, practical guidance across every stage of your property decision.'}
              </p>
            </div>
            <Link href="/services" className="text-sm font-medium text-primary hover:underline">
              {isFr ? 'Tous nos services →' : 'Explore all services →'}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((srv) => (
              <ServiceCard key={String(srv.id)} service={srv} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. About snippet with architectural skyline showcase */}
      <section className="bg-canvas py-16">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 space-y-8">
          <div className="relative overflow-hidden bg-primary text-white rounded-[20px] p-8 md:p-12 shadow-[0_20px_50px_rgba(15,59,76,0.16)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <ArchitecturalBackdrop
              variant="skyline"
              className="absolute inset-0 w-full h-full opacity-35"
              imgClassName="object-cover object-right"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0F3B4C]/95 via-[#0F3B4C]/88 to-[#0F3B4C]/55"
            />
            <div className="relative z-10 lg:col-span-7 space-y-4">
              <div className="w-10 h-1 rounded-full bg-accent" aria-hidden="true" />
              <h2 className="font-display font-semibold text-2xl md:text-3xl text-white">
                {isFr ? 'À propos de ZAWADI HOMES' : 'About ZAWADI HOMES'}
              </h2>
              <p className="text-white/90 leading-relaxed max-w-xl">
                {isFr
                  ? 'Notre nom signifie « cadeau ». Un logement se transmet d’une génération à la suivante, et nous traitons chaque bien comme une décision durable.'
                  : 'Our name means gift. A home is something passed from one generation to the next, so we treat every property as a lasting decision.'}
              </p>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[10px] bg-surface text-primary font-medium text-[15px] hover:bg-canvas transition-colors"
              >
                <span>{isFr ? 'Découvrir notre histoire' : 'Read about us'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {/* 10. Contact Strip card */}
            <div className="relative z-10 lg:col-span-5 bg-surface text-ink p-6 sm:p-7 rounded-[16px] border border-border/80 shadow-md space-y-4">
              <h3 className="font-display font-semibold text-lg text-primary">
                {isFr ? 'Nous contacter' : 'Speak with us directly'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                <div>
                  <div className="text-xs text-muted uppercase font-semibold">WhatsApp</div>
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-primary font-medium hover:underline">
                    {callNumber}
                  </a>
                </div>
                <div>
                  <div className="text-xs text-muted uppercase font-semibold">{isFr ? 'Téléphone' : 'Call'}</div>
                  <a href={`tel:${callNumber.replace(/\s+/g, '')}`} className="text-ink font-medium hover:underline">
                    {callNumber}
                  </a>
                </div>
                <div>
                  <div className="text-xs text-muted uppercase font-semibold">Email</div>
                  <a href={`mailto:${email}`} className="text-ink font-medium hover:underline">
                    {email}
                  </a>
                </div>
                <div>
                  <div className="text-xs text-muted uppercase font-semibold">{isFr ? 'Horaires' : 'Hours'}</div>
                  <div className="text-ink">{hoursSummary}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Developments strip (hidden if none, Section 9.3) */}
      {developments.length > 0 && (
        <section className="bg-surface py-16 border-y border-border">
          <div className="max-w-[1200px] mx-auto px-6 lg:px-10 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display font-semibold text-2xl md:text-4xl text-primary">
                {isFr ? 'Développements en cours' : 'Developments under construction'}
              </h2>
              <Link href="/developments" className="text-sm font-medium text-primary hover:underline">
                {isFr ? 'Voir tous les projets →' : 'View all developments →'}
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {developments.map((dev) => (
                <DevelopmentCard key={String(dev.id)} development={dev} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Testimonials (hidden if none, Section 9.3 & 17.10) */}
      {testimonials.length > 0 && (
        <section className="bg-canvas py-16">
          <div className="max-w-[1200px] mx-auto px-6 lg:px-10 space-y-8">
            <h2 className="font-display font-semibold text-2xl md:text-4xl text-primary">
              {isFr ? 'Témoignages de clients' : 'What clients say'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <TestimonialCard key={String(t.id)} testimonial={t} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Newsletter section */}
      <section className="py-12">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
          <div className="bg-surface border border-border p-8 md:p-12 rounded-[16px] max-w-2xl mx-auto text-center space-y-4 shadow-sm">
            <h2 className="font-display font-semibold text-2xl text-primary">
              {isFr ? 'Recevez les nouvelles annonces par e-mail' : 'Get new listings by email'}
            </h2>
            <p className="text-sm text-muted">
              {isFr
                ? 'Nous vous enverrons d’abord un lien de confirmation.'
                : 'We’ll send a confirmation link first.'}
            </p>
            <NewsletterForm locale={locale} />
          </div>
        </div>
      </section>
    </div>
  )
}
