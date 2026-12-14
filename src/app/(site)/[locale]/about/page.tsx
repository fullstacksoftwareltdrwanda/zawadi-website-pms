import React from 'react'
import type { Metadata } from 'next'
import { Link } from '@/i18n/routing'
import { TeamCard, TestimonialCard } from '@/components/site/ContentCards'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { buildCmsPageMetadata } from '@/lib/pages'
import {
  getCachedPublishedPage,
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
  const [page, settings] = await Promise.all([
    getCachedPublishedPage(['about', 'a-propos'], loc),
    getCachedSettings(),
  ])

  return buildCmsPageMetadata({
    page,
    settings,
    defaultTitle: isFr ? 'À propos | ZAWADI HOMES' : 'About ZAWADI HOMES',
    defaultDescription: isFr
      ? 'ZAWADI HOMES est une entreprise immobilière basée à Kigali, au Rwanda.'
      : 'ZAWADI HOMES is a property company based in Kigali, Rwanda.',
    enPath: '/about',
    frPath: '/a-propos',
    locale,
  })
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const [aboutPage, teamMembers, testimonials] = await Promise.all([
    getCachedPublishedPage(['about', 'a-propos'], loc),
    getCachedTeamMembers(loc),
    getCachedTestimonials(loc, 12),
  ])

  if (aboutPage && Array.isArray(aboutPage.layout) && aboutPage.layout.length > 0) {
    return <RenderBlocks blocks={aboutPage.layout} locale={locale} />
  }

  return (
    <div className="max-w-[900px] mx-auto px-6 py-16 space-y-12">
      <div className="space-y-4">
        <h1 className="font-display font-bold text-3xl md:text-5xl text-primary leading-tight">
          {isFr ? 'Au-delà de la propriété. Bâtir un héritage.' : 'Beyond Property. Building Legacy.'}
        </h1>
        <p className="text-base text-secondary font-medium">ZAWADI HOMES · Kigali, Rwanda</p>
      </div>

      <div className="space-y-6 text-ink leading-relaxed max-w-[68ch] text-base md:text-lg">
        {isFr ? (
          <>
            <p>
              ZAWADI HOMES est une entreprise immobilière basée à Kigali, au Rwanda. Nous aidons à acheter, vendre, louer,
              investir et gérer des biens, avec un accent sur les terrains et les logements haut de gamme, locaux et à l’échelle du pays.
            </p>
            <p>
              Notre nom signifie « cadeau ». Un logement se transmet d’une génération à la suivante, et nous traitons chaque bien
              comme une décision durable.
            </p>
          </>
        ) : (
          <>
            <p>
              ZAWADI HOMES is a property company based in Kigali, Rwanda. We help people buy, sell, rent, invest in, and manage property,
              with a focus on premium, local, and country-wide land and homes.
            </p>
            <p>
              Our name means gift. A home is something passed from one generation to the next, so we treat every property as a lasting decision.
            </p>
          </>
        )}
      </div>

      {teamMembers.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display font-semibold text-2xl text-primary">
            {isFr ? 'Équipe' : 'Leadership'}
          </h2>
          <div className="space-y-4">
            {teamMembers.map((m) => (
              <TeamCard key={String(m.id)} member={m} />
            ))}
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display font-semibold text-2xl text-primary">
            {isFr ? 'Témoignages' : 'Testimonials'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((t) => (
              <TestimonialCard key={String(t.id)} testimonial={t} />
            ))}
          </div>
        </section>
      )}

      <div className="pt-2">
        <Link
          href="/contact"
          className="inline-flex min-h-[46px] items-center bg-primary text-white px-7 rounded-[10px] text-[15px] font-medium hover:opacity-92 transition-opacity"
        >
          {isFr ? 'Contactez-nous' : 'Contact ZAWADI HOMES'}
        </Link>
      </div>
    </div>
  )
}
