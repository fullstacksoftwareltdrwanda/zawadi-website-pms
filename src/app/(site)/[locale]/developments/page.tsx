import React from 'react'
import type { Metadata } from 'next'
import { DevelopmentCard } from '@/components/site/DevelopmentComponents'
import { EmptyState } from '@/components/site/EmptyState'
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
      <section className="bg-[#0A2A3B] text-white border-b border-[#12364A] py-10 md:py-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <h1 className="font-display font-bold text-3xl md:text-4xl text-white">
            {isFr ? 'Projets immobiliers en cours' : 'Developments in progress'}
          </h1>
          <p className="text-[#D4E1E8] max-w-2xl text-sm sm:text-base">
            {isFr
              ? 'Suivez l’avancement architectural, les intérieurs et les unités disponibles sur plan à Kigali et au Rwanda.'
              : 'Follow architectural progress milestones, interior designs, and available off-plan residences across Kigali.'}
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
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
