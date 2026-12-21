import React from 'react'
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/routing'
import { PropertyCard } from '@/components/site/PropertyCard'
import { DevelopmentCard } from '@/components/site/DevelopmentComponents'
import { ServiceCard, TeamCard, TestimonialCard } from '@/components/site/ContentCards'
import { NewsletterForm } from '@/components/site/NewsletterForm'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { HomeEntranceHero } from '@/components/site/HomeEntranceHero'
import { MotionReveal } from '@/components/site/MotionReveal'
import { EmptyState } from '@/components/site/EmptyState'
import { buildCmsPageMetadata } from '@/lib/pages'
import { buildRealEstateAgentJsonLd } from '@/lib/seo'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'
import {
  getCachedDevelopments,
  getCachedDistricts,
  getCachedFeaturedProperties,
  getCachedPosts,
  getCachedPublishedPage,
  getCachedServices,
  getCachedSettings,
  getCachedTeamMembers,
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
  const [homePage, settings] = await Promise.all([
    getCachedPublishedPage(['home', 'accueil'], loc),
    getCachedSettings(),
  ])

  return buildCmsPageMetadata({
    page: homePage,
    settings,
    defaultTitle: isFr
      ? 'ZAWADI HOMES · Biens immobiliers à Kigali et au Rwanda'
      : 'ZAWADI HOMES · Properties in Kigali and Rwanda',
    defaultDescription: isFr
      ? 'Maisons, appartements, terrains et développements immobiliers à Kigali et partout au Rwanda.'
      : 'Homes, apartments, land, and developments across Kigali and Rwanda.',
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

  let settings: any = null
  let districts: any[] = []
  let featuredProperties: any[] = []
  let developments: any[] = []
  let services: any[] = []
  let teamMembers: any[] = []
  let testimonials: any[] = []
  let latestPosts: any[] = []
  let homePage: any = null

  try {
    const [
      settingsDoc,
      districtDocs,
      propDocs,
      devDocs,
      srvDocs,
      teamDocs,
      testDocs,
      postDocs,
      pageDoc,
    ] = await Promise.all([
      getCachedSettings(),
      getCachedDistricts(),
      getCachedFeaturedProperties(loc, 6),
      getCachedDevelopments(loc, 3),
      getCachedServices(loc, 6),
      getCachedTeamMembers(loc),
      getCachedTestimonials(loc, 6),
      getCachedPosts(loc, 3),
      getCachedPublishedPage(['home', 'accueil'], loc),
    ])
    settings = settingsDoc
    districts = districtDocs
    featuredProperties = propDocs
    developments = devDocs
    services = srvDocs
    teamMembers = teamDocs
    testimonials = testDocs
    latestPosts = postDocs
    homePage = pageDoc
  } catch {
    // Graceful empty fallback before DB migrations or seed
  }

  const rwfPerUsd = settings?.rwfPerUsd || 1400
  const whatsappUrl = getGenericWhatsAppUrl(settings?.whatsappNumber, locale)
  const jsonLd = buildRealEstateAgentJsonLd(settings)

  const latestArticlesSection = latestPosts.length > 0 && (
    <section className="py-14">
      <MotionReveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
            {isFr ? 'Articles récents' : 'Latest articles'}
          </h2>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <span>{isFr ? 'Tous les articles' : 'All articles'}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {latestPosts.map((post: any) => {
            const pTitle = typeof post.title === 'string' ? post.title : post.slug
            const dateStr = post.publishedAt || post.createdAt
            const fDate = dateStr
              ? new Date(dateStr).toLocaleDateString(isFr ? 'fr-FR' : 'en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : ''
            return (
              <article
                key={String(post.id)}
                className="bg-surface border border-border rounded-[12px] p-5 flex flex-col gap-3"
              >
                {fDate && <span className="text-xs text-muted">{fDate}</span>}
                <h3 className="font-display font-semibold text-lg text-ink leading-snug">
                  <Link
                    href={{ pathname: '/blog/[slug]', params: { slug: post.slug } } as any}
                    className="hover:text-primary transition-colors duration-150"
                  >
                    {pTitle}
                  </Link>
                </h3>
                {post.excerpt && (
                  <p className="text-sm text-muted leading-relaxed line-clamp-3 flex-1">
                    {post.excerpt}
                  </p>
                )}
                <Link
                  href={{ pathname: '/blog/[slug]', params: { slug: post.slug } } as any}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline pt-1"
                >
                  <span>{isFr ? 'Lire' : 'Read'}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </article>
            )
          })}
        </div>
      </MotionReveal>
    </section>
  )

  if (homePage && Array.isArray(homePage.layout) && homePage.layout.length > 0) {
    return (
      <>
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
        {latestArticlesSection}
      </>
    )
  }

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <HomeEntranceHero
        locale={locale}
        districts={districts}
        whatsappUrl={whatsappUrl}
      />

      {/* Featured properties */}
      <section className="py-14">
        <MotionReveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
              {isFr ? 'Biens en vedette' : 'Featured properties'}
            </h2>
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              <span>{isFr ? 'Voir tous les biens' : 'Browse all properties'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          {featuredProperties.length === 0 ? (
            <EmptyState
              title={isFr ? 'Nouveaux biens en préparation' : 'New listings in preparation'}
              description={
                isFr
                  ? 'De nouveaux biens à Kigali et au Rwanda seront publiés ici.'
                  : 'Verified properties across Kigali and Rwanda will appear here soon.'
              }
              actionLabel={isFr ? 'Écrivez-nous sur WhatsApp' : 'Message us on WhatsApp'}
              actionHref={whatsappUrl}
            />
          ) : (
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
          )}
        </MotionReveal>
      </section>

      {/* Developments in progress */}
      {developments.length > 0 && (
        <section className="bg-stone border-y border-border py-14">
          <MotionReveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                {isFr ? 'Projets immobiliers en cours' : 'Developments in progress'}
              </h2>
              <Link
                href="/developments"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <span>{isFr ? 'Voir les projets' : 'View developments'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
            {developments.length === 1 ? (
              <DevelopmentCard
                key={String(developments[0].id)}
                development={developments[0]}
                locale={locale}
                priority
                featured
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {developments.map((dev) => (
                  <DevelopmentCard key={String(dev.id)} development={dev} locale={locale} priority />
                ))}
              </div>
            )}
          </MotionReveal>
        </section>
      )}

      {/* Services */}
      {services.length > 0 && (
        <section className="bg-surface border-b border-border py-14">
          <MotionReveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                {isFr ? 'Nos services' : 'Our services'}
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
              {services.map((srv) => (
                <ServiceCard key={String(srv.id)} service={srv} locale={locale} />
              ))}
            </div>
          </MotionReveal>
        </section>
      )}

      {/* Team (only when owner has published team members) */}
      {teamMembers.length > 0 && (
        <section className="py-14">
          <MotionReveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
                {isFr ? 'Notre équipe' : 'Team'}
              </h2>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <span>{isFr ? 'À propos de ZAWADI HOMES' : 'About ZAWADI HOMES'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teamMembers.map((member) => (
                <TeamCard key={String(member.id)} member={member} />
              ))}
            </div>
          </MotionReveal>
        </section>
      )}

      {/* Testimonials (only when owner has published testimonials) */}
      {testimonials.length > 0 && (
        <section className="bg-stone border-y border-border py-14">
          <MotionReveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <h2 className="font-display font-semibold text-2xl md:text-3xl text-primary">
              {isFr ? 'Avis de nos clients' : 'Client testimonials'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <TestimonialCard key={String(t.id)} testimonial={t} />
              ))}
            </div>
          </MotionReveal>
        </section>
      )}

      {/* Blog articles (only when published posts exist) */}
      {latestArticlesSection}

      {/* Newsletter */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="bg-surface border border-border rounded-[12px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-1.5">
            <h2 className="font-display font-semibold text-2xl text-primary">
              {isFr ? 'Recevez les nouvelles annonces par e-mail' : 'Get new listings by email'}
            </h2>
            <p className="text-sm text-muted">
              {isFr
                ? 'Nous vous enverrons d’abord un lien de confirmation.'
                : 'We’ll send a confirmation link first.'}
            </p>
          </div>
          <div className="lg:col-span-6">
            <NewsletterForm locale={locale} />
          </div>
        </div>
      </section>
    </div>
  )
}
