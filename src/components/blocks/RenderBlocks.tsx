import React from 'react'
import { Link } from '@/i18n/routing'
import { ArrowRight, Building2, Home, KeyRound, Maximize2, MessageCircle, ShieldCheck } from 'lucide-react'
import { ResponsiveImage } from '@/components/site/ResponsiveImage'
import { ArchitecturalBackdrop } from '@/components/site/ArchitecturalBackdrop'
import { RichText } from '@/components/site/RichText'
import { PropertyCard } from '@/components/site/PropertyCard'
import { DevelopmentCard } from '@/components/site/DevelopmentComponents'
import {
  FaqAccordion,
  ServiceCard,
  TeamCard,
  TestimonialCard,
} from '@/components/site/ContentCards'
import { NewsletterForm } from '@/components/site/NewsletterForm'
import { MapView } from '@/components/site/MapView'
import { MotionReveal } from '@/components/site/MotionReveal'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'
import { formatOpeningHoursSummary } from '@/lib/hours'
import { HomeSearch } from '@/components/site/HomeSearch'
import {
  getCachedDevelopments,
  getCachedFeaturedProperties,
  getCachedPropertyMapPins,
  getCachedServices,
  getCachedSettings,
  getCachedTeamMembers,
  getCachedTestimonials,
} from '@/lib/cms-cache'

export async function RenderBlocks({
  blocks,
  locale,
  districts = [],
  injectHomeSearchAfterFirstHero = false,
}: {
  blocks?: any[] | null
  locale: string
  districts?: any[]
  injectHomeSearchAfterFirstHero?: boolean
}) {
  if (!Array.isArray(blocks) || blocks.length === 0) return null

  const settings = await getCachedSettings()
  const rwfPerUsd = (settings as any)?.rwfPerUsd || 1400
  const whatsappNumber = (settings as any)?.whatsappNumber || '250788211515'
  const hoursSummary = formatOpeningHoursSummary((settings as any)?.openingHours, locale)
  const isFr = locale === 'fr'
  const loc: 'en' | 'fr' = isFr ? 'fr' : 'en'

  const renderedBlocks = await Promise.all(
    blocks.map(async (block, idx) => {
      if (!block?.blockType) return null

      switch (block.blockType) {
        case 'hero': {
          const hasImage = Boolean(block.image)
          const isHomeHero = injectHomeSearchAfterFirstHero && idx === 0
          const useLightHero = hasImage || isHomeHero
          const secondaryHref =
            block.secondaryButtonUrl || getGenericWhatsAppUrl(whatsappNumber, locale)
          const secondaryExternal = secondaryHref.startsWith('http')

          return (
            <section
              key={block.id || idx}
              className={`relative overflow-hidden ${
                isHomeHero
                  ? 'pt-12 pb-16 md:pt-20 md:pb-24'
                  : 'py-14 md:py-20'
              } ${useLightHero ? 'bg-canvas text-ink border-b border-border/70' : 'bg-primary text-white'}`}
            >
              {isHomeHero && !hasImage && (
                <>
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
                </>
              )}

              {!useLightHero && (
                <>
                  <ArchitecturalBackdrop
                    variant="skyline"
                    priority
                    className="absolute inset-0 w-full h-full opacity-25"
                    imgClassName="object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-[#0F3B4C]/95 via-[#0F3B4C]/85 to-[#0F3B4C]/70"
                  />
                </>
              )}

              <div
                className={`relative z-10 max-w-[1200px] mx-auto px-6 lg:px-10 ${
                  isHomeHero ? 'space-y-12 ' : ''
                }${block.align === 'center' ? 'text-center' : ''}`}
              >
                <div
                  className={
                    hasImage
                      ? 'grid grid-cols-1 lg:grid-cols-2 gap-10 items-center'
                      : `max-w-2xl space-y-6 ${block.align === 'center' ? 'mx-auto' : ''}`
                  }
                >
                  <div className="space-y-5">
                    {!useLightHero && (
                      <img src="/brand/icon-dark.svg" alt="" className="w-12 h-12" />
                    )}
                    {isHomeHero && !block.eyebrow && (
                      <div className="inline-flex items-center gap-2 rounded-full bg-surface/90 backdrop-blur-sm border border-border px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
                        <span>Kigali &amp; Rwanda · ZAWADI HOMES</span>
                      </div>
                    )}
                    {block.eyebrow && (
                      <div
                        className={`text-xs font-semibold uppercase tracking-widest ${
                          useLightHero ? 'text-secondary' : 'text-accent'
                        }`}
                      >
                        {block.eyebrow}
                      </div>
                    )}
                    <h1
                      className={`font-display font-bold tracking-[-0.02em] ${
                        isHomeHero
                          ? 'text-4xl sm:text-5xl md:text-[56px] leading-[1.06]'
                          : 'text-3xl sm:text-5xl leading-[1.1]'
                      } ${useLightHero ? 'text-primary' : 'text-white'}`}
                    >
                      {block.heading}
                    </h1>
                    {block.text && (
                      <p
                        className={`text-base sm:text-lg leading-relaxed ${
                          useLightHero ? 'text-ink/80' : 'text-white/90'
                        }`}
                      >
                        {block.text}
                      </p>
                    )}
                    {(block.primaryButtonText || block.secondaryButtonText) && (
                      <div
                        className={`flex flex-wrap gap-3 pt-1 ${
                          block.align === 'center' ? 'justify-center' : ''
                        }`}
                      >
                        {block.primaryButtonText && (
                          <Link
                            href={(block.primaryButtonUrl || '/properties') as any}
                            className={`min-h-[48px] inline-flex items-center gap-2 px-7 rounded-[10px] text-[15px] font-medium shadow-sm transition-all ${
                              useLightHero
                                ? 'bg-primary text-white hover:bg-[#0b2d3a] hover:shadow-md'
                                : 'bg-surface text-primary hover:bg-canvas'
                            }`}
                          >
                            <span>{block.primaryButtonText}</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </Link>
                        )}
                        {block.secondaryButtonText && (
                          <a
                            href={secondaryHref}
                            target={secondaryExternal ? '_blank' : undefined}
                            rel={secondaryExternal ? 'noopener noreferrer' : undefined}
                            className={`min-h-[48px] inline-flex items-center gap-2 px-6 rounded-[10px] text-[15px] font-medium border transition-colors ${
                              useLightHero
                                ? 'bg-surface/92 backdrop-blur-sm border-primary/80 text-primary hover:bg-surface'
                                : 'border-white/40 text-white hover:bg-white/10'
                            }`}
                          >
                            {secondaryExternal && <MessageCircle className="w-4 h-4 text-accent" aria-hidden="true" />}
                            <span>{block.secondaryButtonText}</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                  {hasImage && (
                    <div className="aspect-[16/10] rounded-[18px] overflow-hidden border border-border shadow-md">
                      <ResponsiveImage
                        media={block.image}
                        altFallback={block.heading}
                        priority
                        className="w-full h-full"
                      />
                    </div>
                  )}
                </div>
                {isHomeHero && (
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
                )}
              </div>
            </section>
          )
        }

        case 'prose':
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-10">
              <RichText content={block.body} />
            </section>
          )

        case 'imageText':
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
                <div className={block.imageSide === 'right' ? 'md:order-2' : ''}>
                  <div className="aspect-[16/10] rounded-[16px] overflow-hidden border border-border">
                    <ResponsiveImage
                      media={block.image}
                      altFallback={block.heading}
                      className="w-full h-full"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                    {block.heading}
                  </h2>
                  <p className="text-ink leading-relaxed whitespace-pre-line">{block.text}</p>
                </div>
              </div>
            </section>
          )

        case 'servicesGrid': {
          const serviceDocs = await getCachedServices(loc, 12)
          if (serviceDocs.length === 0) return null
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12 space-y-8">
              {(block.heading || block.intro) && (
                <div className="max-w-2xl space-y-2">
                  {block.heading && (
                    <h2 className="font-display font-semibold text-3xl text-primary">
                      {block.heading}
                    </h2>
                  )}
                  {block.intro && <p className="text-muted">{block.intro}</p>}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {serviceDocs.map((srv: any) => (
                  <ServiceCard key={String(srv.id)} service={srv} locale={locale} />
                ))}
              </div>
            </section>
          )
        }

        case 'featuredProperties': {
          const count = Math.min(12, Math.max(3, Number(block.count) || 6))
          const sort = block.mode === 'latest' ? '-createdAt' : '-featured,-createdAt'
          const propDocs = await getCachedFeaturedProperties(loc, count, sort)
          if (propDocs.length === 0) return null
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12 space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display font-semibold text-3xl text-primary">
                  {block.heading || (isFr ? 'Biens en vedette' : 'Featured properties')}
                </h2>
                <Link href="/properties" className="text-sm font-medium text-primary hover:underline">
                  {isFr ? 'Voir tous les biens →' : 'Browse all properties →'}
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {propDocs.map((prop: any) => (
                  <PropertyCard
                    key={String(prop.id)}
                    property={prop}
                    locale={locale}
                    rwfPerUsd={rwfPerUsd}
                  />
                ))}
              </div>
            </section>
          )
        }

        case 'developmentsStrip': {
          const devDocs = await getCachedDevelopments(
            loc,
            Math.min(6, Math.max(1, Number(block.count) || 3))
          )
          if (devDocs.length === 0) return null
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12 space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display font-semibold text-3xl text-primary">
                  {block.heading || (isFr ? 'Développements en cours' : 'Developments under construction')}
                </h2>
                <Link href="/developments" className="text-sm font-medium text-primary hover:underline">
                  {isFr ? 'Voir les projets →' : 'View all developments →'}
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {devDocs.map((dev: any) => (
                  <DevelopmentCard key={String(dev.id)} development={dev} locale={locale} />
                ))}
              </div>
            </section>
          )
        }

        case 'categoryTiles':
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12 space-y-6">
              {block.heading && (
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                    {block.heading}
                  </h2>
                </div>
              )}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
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
                      {isFr ? 'Parcelles évaluées' : 'Evaluated plots across Rwanda'}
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
            </section>
          )

        case 'stats':
          if (!Array.isArray(block.items) || block.items.length === 0) return null
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-10">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {block.items.slice(0, 4).map((stat: any, sIdx: number) => (
                  <div
                    key={stat.id || sIdx}
                    className="bg-surface border border-border rounded-[16px] p-6 text-center space-y-1 shadow-sm"
                  >
                    <div className="font-display font-bold text-3xl text-primary">{stat.value}</div>
                    <div className="text-sm text-muted">{stat.label}</div>
                  </div>
                ))}
              </div>
            </section>
          )

        case 'team': {
          const teamDocs = await getCachedTeamMembers(loc)
          if (teamDocs.length === 0) return null
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12 space-y-6">
              {block.heading && (
                <h2 className="font-display font-semibold text-3xl text-primary">
                  {block.heading}
                </h2>
              )}
              <div className="space-y-4">
                {teamDocs.map((member: any) => (
                  <TeamCard key={String(member.id)} member={member} />
                ))}
              </div>
            </section>
          )
        }

        case 'testimonials': {
          const testDocs = await getCachedTestimonials(loc, 12)
          if (testDocs.length === 0) return null
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12 space-y-6">
              {block.heading && (
                <h2 className="font-display font-semibold text-3xl text-primary">
                  {block.heading}
                </h2>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {testDocs.map((t: any) => (
                  <TestimonialCard key={String(t.id)} testimonial={t} />
                ))}
              </div>
            </section>
          )
        }

        case 'faq':
          return (
            <section key={block.id || idx} className="max-w-[840px] mx-auto px-6 py-12 space-y-6">
              {block.heading && (
                <h2 className="font-display font-semibold text-3xl text-primary">
                  {block.heading}
                </h2>
              )}
              <FaqAccordion items={block.items || []} />
            </section>
          )

        case 'ctaBanner': {
          const href =
            block.buttonType === 'whatsapp'
              ? getGenericWhatsAppUrl(whatsappNumber, locale)
              : block.buttonUrl || '/contact'
          const external = block.buttonType === 'whatsapp' || href.startsWith('http')
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-10">
              <MotionReveal>
                <div className="relative overflow-hidden bg-primary text-white rounded-[20px] p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[0_20px_50px_rgba(15,59,76,0.18)]">
                  <ArchitecturalBackdrop
                    variant="skyline"
                    className="absolute inset-0 w-full h-full opacity-35"
                    imgClassName="object-cover object-right"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-[#0F3B4C]/95 via-[#0F3B4C]/88 to-[#0F3B4C]/55"
                  />
                  <div className="relative z-10 space-y-2.5 max-w-xl">
                    <div className="w-10 h-1 rounded-full bg-accent" aria-hidden="true" />
                    <h2 className="font-display font-semibold text-2xl md:text-3xl">
                      {block.heading}
                    </h2>
                    {block.text && <p className="text-white/90 text-sm md:text-base leading-relaxed">{block.text}</p>}
                  </div>
                  {external ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-10 min-h-[48px] inline-flex items-center gap-2 px-6 rounded-[10px] bg-surface text-primary font-semibold text-[15px] hover:bg-canvas shadow-sm transition-all shrink-0"
                    >
                      <span>{block.buttonLabel}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={href as any}
                      className="relative z-10 min-h-[48px] inline-flex items-center gap-2 px-6 rounded-[10px] bg-surface text-primary font-semibold text-[15px] hover:bg-canvas shadow-sm transition-all shrink-0"
                    >
                      <span>{block.buttonLabel}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </MotionReveal>
            </section>
          )
        }

        case 'newsletter':
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-10">
              <div className="bg-surface border border-border p-8 md:p-12 rounded-[16px] max-w-2xl mx-auto text-center space-y-4">
                <h2 className="font-display font-semibold text-2xl text-primary">
                  {block.heading ||
                    (isFr
                      ? 'Recevez les nouvelles annonces par e-mail'
                      : 'Get new listings by email')}
                </h2>
                <p className="text-sm text-muted">
                  {block.text ||
                    (isFr
                      ? 'Nous vous enverrons d’abord un lien de confirmation.'
                      : 'We’ll send a confirmation link first.')}
                </p>
                <NewsletterForm locale={locale} />
              </div>
            </section>
          )

        case 'contactDetails':
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-10 space-y-6">
              {block.heading && (
                <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                  {block.heading}
                </h2>
              )}
              <div className="bg-surface border border-border rounded-[16px] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    WhatsApp
                  </div>
                  <a
                    href={getGenericWhatsAppUrl(whatsappNumber, locale)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary hover:underline"
                  >
                    {(settings as any)?.callNumber || '+250 788 211 515'}
                  </a>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    {isFr ? 'Téléphone' : 'Call'}
                  </div>
                  <a
                    href={`tel:${((settings as any)?.callNumber || '+250788211515').replace(/\s+/g, '')}`}
                    className="font-medium text-ink hover:underline"
                  >
                    {(settings as any)?.callNumber || '+250 788 211 515'}
                  </a>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Email
                  </div>
                  <a
                    href={`mailto:${(settings as any)?.email || 'info@zawa.rw'}`}
                    className="font-medium text-ink hover:underline"
                  >
                    {(settings as any)?.email || 'info@zawa.rw'}
                  </a>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    {isFr ? 'Adresse et horaires' : 'Location and hours'}
                  </div>
                  <div className="text-ink">
                    {(settings as any)?.addressText || 'Kigali, Rwanda'} · {hoursSummary}
                  </div>
                </div>
              </div>
            </section>
          )

        case 'propertyMap': {
          const pins = await getCachedPropertyMapPins(loc)

          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-6 lg:px-10 py-10 space-y-6">
              {block.heading && (
                <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                  {block.heading}
                </h2>
              )}
              <MapView
                pins={pins}
                centreLat={(settings as any)?.mapCentreLat || -1.9441}
                centreLng={(settings as any)?.mapCentreLng || 30.0619}
                locale={locale}
              />
            </section>
          )
        }

        default:
          return null
      }
    })
  )

  return <>{renderedBlocks}</>
}
