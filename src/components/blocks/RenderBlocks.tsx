import React from 'react'
import { Link } from '@/i18n/routing'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { ResponsiveImage } from '@/components/site/ResponsiveImage'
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
import { HomeEntranceHero } from '@/components/site/HomeEntranceHero'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'
import { formatOpeningHoursSummary } from '@/lib/hours'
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
  const whatsappUrl = getGenericWhatsAppUrl(whatsappNumber, locale)
  const hoursSummary = formatOpeningHoursSummary((settings as any)?.openingHours, locale)
  const isFr = locale === 'fr'
  const loc: 'en' | 'fr' = isFr ? 'fr' : 'en'

  const renderedBlocks = await Promise.all(
    blocks.map(async (block, idx) => {
      if (!block?.blockType) return null

      switch (block.blockType) {
        case 'hero': {
          const isHomeHero = injectHomeSearchAfterFirstHero && idx === 0
          if (isHomeHero) {
            return (
              <HomeEntranceHero
                key={block.id || idx}
                locale={locale}
                districts={districts}
                whatsappUrl={whatsappUrl}
                heroVideoUrl={(settings as any)?.heroVideoUrl || undefined}
                heading={
                  block.heading ||
                  (isFr ? 'Au-delà de la propriété. Bâtir un héritage.' : 'Beyond Property. Building Legacy.')
                }
                text={block.text}
                primaryButtonText={block.primaryButtonText}
                primaryButtonUrl={block.primaryButtonUrl}
                secondaryButtonText={block.secondaryButtonText}
                secondaryButtonUrl={block.secondaryButtonUrl}
              />
            )
          }

          const hasImage = Boolean(block.image)
          const secondaryHref = block.secondaryButtonUrl || whatsappUrl
          const secondaryExternal = secondaryHref.startsWith('http')

          return (
            <section
              key={block.id || idx}
              className="relative overflow-hidden py-12 md:py-16 bg-[#0A2A3B] text-white border-b border-[#12364A]"
            >
              <div aria-hidden="true" className="arch-grid-dark absolute inset-0 pointer-events-none" />
              <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
                <div
                  className={
                    hasImage
                      ? 'grid grid-cols-1 lg:grid-cols-2 gap-8 items-center'
                      : 'max-w-2xl space-y-4'
                  }
                >
                  <div className="space-y-4">
                    <h1 className="font-display font-bold tracking-[-0.02em] text-3xl sm:text-5xl leading-[1.1] text-white">
                      {block.heading}
                    </h1>
                    {block.text && (
                      <p className="text-base sm:text-lg leading-relaxed text-[#D4E1E8]">
                        {block.text}
                      </p>
                    )}
                    {(block.primaryButtonText || block.secondaryButtonText) && (
                      <div className="flex flex-wrap gap-3 pt-1">
                        {block.primaryButtonText && (
                          <Link
                            href={(block.primaryButtonUrl || '/properties') as any}
                            className="min-h-[44px] inline-flex items-center gap-2 px-6 rounded-[8px] text-[15px] font-semibold bg-surface text-primary hover:bg-accent-soft transition-colors duration-150"
                          >
                            <span>{block.primaryButtonText}</span>
                            <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                          </Link>
                        )}
                        {block.secondaryButtonText && (
                          <a
                            href={secondaryHref}
                            target={secondaryExternal ? '_blank' : undefined}
                            rel={secondaryExternal ? 'noopener noreferrer' : undefined}
                            className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-[8px] text-[15px] font-medium border border-white/30 text-white hover:bg-white/10 transition-colors duration-150"
                          >
                            {secondaryExternal && (
                              <MessageCircle className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                            )}
                            <span>{block.secondaryButtonText}</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                  {hasImage && (
                    <div className="aspect-[16/10] rounded-[12px] overflow-hidden border border-white/20">
                      <ResponsiveImage
                        media={block.image}
                        altFallback={block.heading}
                        priority
                        className="w-full h-full"
                      />
                    </div>
                  )}
                </div>
              </div>
            </section>
          )
        }

        case 'prose':
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <RichText content={block.body} />
            </section>
          )

        case 'imageText':
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <MotionReveal>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-surface border border-border rounded-[12px] p-6 sm:p-8">
                  <div className={block.imageSide === 'right' ? 'md:order-2' : ''}>
                    <div className="aspect-[16/10] rounded-[10px] overflow-hidden border border-border">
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
              </MotionReveal>
            </section>
          )

        case 'servicesGrid': {
          const serviceDocs = await getCachedServices(loc, 12)
          if (serviceDocs.length === 0) return null
          return (
            <section key={block.id || idx} className="bg-surface border-y border-border py-14">
              <MotionReveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                    {block.heading || (isFr ? 'Nos services' : 'Our services')}
                  </h2>
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    <span>{isFr ? 'Tous nos services' : 'All services'}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border rounded-[12px] overflow-hidden">
                  {serviceDocs.map((srv: any) => (
                    <ServiceCard key={String(srv.id)} service={srv} locale={locale} />
                  ))}
                </div>
              </MotionReveal>
            </section>
          )
        }

        case 'featuredProperties': {
          const count = Math.min(12, Math.max(3, Number(block.count) || 6))
          const sort = block.mode === 'latest' ? '-createdAt' : '-featured,-createdAt'
          const propDocs = await getCachedFeaturedProperties(loc, count, sort)
          if (propDocs.length === 0) return null
          return (
            <section key={block.id || idx} className="py-14">
              <MotionReveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                    {block.heading || (isFr ? 'Biens en vedette' : 'Featured properties')}
                  </h2>
                  <Link
                    href="/properties"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    <span>{isFr ? 'Voir tous les biens' : 'Browse all properties'}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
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
              </MotionReveal>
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
            <section key={block.id || idx} className="bg-stone border-y border-border py-14">
              <MotionReveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                    {block.heading ||
                      (isFr ? 'Projets immobiliers en cours' : 'Developments in progress')}
                  </h2>
                  <Link
                    href="/developments"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    <span>{isFr ? 'Voir les projets' : 'View developments'}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
                {devDocs.length === 1 ? (
                  <DevelopmentCard
                    key={String(devDocs[0].id)}
                    development={devDocs[0]}
                    locale={locale}
                    priority
                    featured
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {devDocs.map((dev: any) => (
                      <DevelopmentCard key={String(dev.id)} development={dev} locale={locale} priority />
                    ))}
                  </div>
                )}
              </MotionReveal>
            </section>
          )
        }

        case 'categoryTiles':
          return (
            <section key={block.id || idx} className="py-12">
              <MotionReveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
                {block.heading && (
                  <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                    {block.heading}
                  </h2>
                )}
                <div className="grid grid-cols-2 lg:grid-cols-4 border border-border rounded-[12px] bg-surface divide-y lg:divide-y-0 lg:divide-x divide-border overflow-hidden">
                  {[
                    {
                      href: { pathname: '/properties', query: { category: 'sale' } },
                      title: isFr ? 'À vendre' : 'For sale',
                      desc: isFr ? 'Maisons et appartements' : 'Houses and apartments',
                    },
                    {
                      href: { pathname: '/properties', query: { category: 'rent' } },
                      title: isFr ? 'À louer' : 'For rent',
                      desc: isFr ? 'Résidentiel et commercial' : 'Residential and commercial',
                    },
                    {
                      href: { pathname: '/properties', query: { type: 'land' } },
                      title: isFr ? 'Terrains' : 'Land',
                      desc: isFr ? 'Parcelles au Rwanda' : 'Plots across Rwanda',
                    },
                    {
                      href: '/developments',
                      title: isFr ? 'Développements' : 'Developments',
                      desc: isFr ? 'Projets en cours' : 'Projects under construction',
                    },
                  ].map((item, cIdx) => (
                    <Link
                      key={cIdx}
                      href={item.href as any}
                      className="group p-5 sm:p-6 flex items-center justify-between gap-3 hover:bg-canvas transition-colors duration-150"
                    >
                      <div>
                        <div className="font-display font-semibold text-base text-ink group-hover:text-primary">
                          {item.title}
                        </div>
                        <div className="text-xs text-muted mt-0.5">{item.desc}</div>
                      </div>
                      <ArrowRight
                        className="w-4 h-4 text-muted group-hover:text-primary shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </MotionReveal>
            </section>
          )

        case 'stats':
          if (!Array.isArray(block.items) || block.items.length === 0) return null
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {block.items.slice(0, 4).map((stat: any, sIdx: number) => (
                  <div
                    key={stat.id || sIdx}
                    className="bg-surface border border-border rounded-[12px] p-5 space-y-1"
                  >
                    <div className="font-display font-bold text-2xl text-primary tabular-nums">
                      {stat.value}
                    </div>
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
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-5">
              <MotionReveal className="space-y-5">
                {block.heading && (
                  <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                    {block.heading}
                  </h2>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {teamDocs.map((member: any) => (
                    <TeamCard key={String(member.id)} member={member} />
                  ))}
                </div>
              </MotionReveal>
            </section>
          )
        }

        case 'testimonials': {
          const testDocs = await getCachedTestimonials(loc, 12)
          if (testDocs.length === 0) return null
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-5">
              <MotionReveal className="space-y-5">
                {block.heading && (
                  <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                    {block.heading}
                  </h2>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {testDocs.map((t: any) => (
                    <TestimonialCard key={String(t.id)} testimonial={t} />
                  ))}
                </div>
              </MotionReveal>
            </section>
          )
        }

        case 'faq':
          return (
            <section key={block.id || idx} className="max-w-[840px] mx-auto px-4 sm:px-6 py-12 space-y-5">
              {block.heading && (
                <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                  {block.heading}
                </h2>
              )}
              <FaqAccordion items={block.items || []} />
            </section>
          )

        case 'ctaBanner': {
          const href =
            block.buttonType === 'whatsapp'
              ? whatsappUrl
              : block.buttonUrl || '/contact'
          const external = block.buttonType === 'whatsapp' || href.startsWith('http')
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <MotionReveal>
                <div className="bg-[#0A2A3B] text-white border border-[#12364A] rounded-[12px] p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-xl">
                    <h2 className="font-display font-semibold text-2xl md:text-3xl text-white">
                      {block.heading}
                    </h2>
                    {block.text && (
                      <p className="text-[#D4E1E8] text-sm md:text-base leading-relaxed">
                        {block.text}
                      </p>
                    )}
                  </div>
                  {external ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] inline-flex items-center gap-2 px-6 rounded-[8px] bg-surface text-primary font-semibold text-[15px] hover:bg-accent-soft transition-colors duration-150 shrink-0"
                    >
                      <span>{block.buttonLabel}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={href as any}
                      className="min-h-[44px] inline-flex items-center gap-2 px-6 rounded-[8px] bg-surface text-primary font-semibold text-[15px] hover:bg-accent-soft transition-colors duration-150 shrink-0"
                    >
                      <span>{block.buttonLabel}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </MotionReveal>
            </section>
          )
        }

        case 'newsletter':
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <div className="bg-surface border border-border rounded-[12px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-6 space-y-1.5">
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
                </div>
                <div className="lg:col-span-6">
                  <NewsletterForm locale={locale} />
                </div>
              </div>
            </section>
          )

        case 'contactDetails':
          return (
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-5">
              {block.heading && (
                <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                  {block.heading}
                </h2>
              )}
              <div className="bg-surface border border-border rounded-[12px] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    WhatsApp
                  </div>
                  <a
                    href={whatsappUrl}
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
            <section key={block.id || idx} className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-5">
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
