import React from 'react'
import type { Metadata } from 'next'
import { DevelopmentCard } from '@/components/site/DevelopmentComponents'
import { EmptyState } from '@/components/site/EmptyState'
import { ArchitecturalBackdrop } from '@/components/site/ArchitecturalBackdrop'
import { buildAlternates } from '@/lib/seo'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'
import { getCachedDevelopments, getCachedSettings } from '@/lib/cms-cache'

export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isFr = locale === 'fr'
  return {
    title: isFr ? 'Développements immobiliers | ZAWADI HOMES' : 'Developments | ZAWADI HOMES',
    description: isFr
      ? 'Suivez l’avancement des projets immobiliers neufs à Kigali et au Rwanda.'
      : 'Track progress stages, updates, and available properties across ZAWADI HOMES developments.',
    alternates: buildAlternates('/developments', '/developpements', locale),
  }
}

export default async function DevelopmentsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const [developments, settings] = await Promise.all([
    getCachedDevelopments(loc, 50),
    getCachedSettings(),
  ])
  const whatsappNumber = (settings as any)?.whatsappNumber || '250788211515'

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#082430] via-[#0F3B4C] to-[#154A5E] text-white border-b border-border py-12 md:py-14">
        <ArchitecturalBackdrop
          variant="skyline"
          className="absolute inset-y-0 right-0 w-full md:w-2/3 opacity-20 mix-blend-luminosity"
          imgClassName="object-cover object-right"
        />
        <div
          aria-hidden="true"
          className="arch-grid-dark absolute inset-0 opacity-50 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#082430]/92 via-[#0F3B4C]/85 to-[#0F3B4C]/65"
        />
        <div className="relative z-10 max-w-[1200px] mx-auto px-6 lg:px-10 space-y-2.5 max-w-2xl lg:max-w-[1200px]">
          <div className="w-10 h-1 rounded-full bg-[#C9A66B]" aria-hidden="true" />
          <h1 className="font-display font-bold text-3xl md:text-5xl text-white">
            {isFr ? 'Projets immobiliers en cours' : 'Developments in progress'}
          </h1>
          <p className="text-white/85 max-w-2xl">
            {isFr
              ? 'Suivez l’avancement architectural, les intérieurs et les unités disponibles sur plan à Kigali et au Rwanda.'
              : 'Follow architectural progress milestones, interior designs, and available off-plan residences across Kigali.'}
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12 space-y-10">
        {developments.length === 0 ? (
          <EmptyState
            title={
              isFr
                ? 'Nouveaux programmes en cours de préparation'
                : 'New developments in preparation'
            }
            description={
              isFr
                ? 'Les projets en cours de construction seront publiés ici avec leurs étapes et photos de chantier.'
                : 'New development projects will appear here with progress bars and dated updates. Message us on WhatsApp to ask about upcoming sites.'
            }
            actionLabel={isFr ? 'Écrivez-nous sur WhatsApp' : 'Message us on WhatsApp'}
            actionHref={getGenericWhatsAppUrl(whatsappNumber, locale)}
          />
        ) : developments.length === 1 ? (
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
      </div>
    </div>
  )
}
