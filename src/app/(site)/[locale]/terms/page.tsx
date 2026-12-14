import React from 'react'
import type { Metadata } from 'next'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { buildCmsPageMetadata } from '@/lib/pages'
import { getCachedPublishedPage, getCachedSettings } from '@/lib/cms-cache'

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
    getCachedPublishedPage(['terms', 'conditions'], loc),
    getCachedSettings(),
  ])

  return buildCmsPageMetadata({
    page,
    settings,
    defaultTitle: isFr ? 'Conditions d’utilisation | ZAWADI HOMES' : 'Terms of use | ZAWADI HOMES',
    defaultDescription: isFr
      ? 'Conditions générales d’utilisation du site zawa.rw.'
      : 'Terms of use for ZAWADI HOMES listings and website.',
    enPath: '/terms',
    frPath: '/conditions',
    locale,
  })
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const customPage = await getCachedPublishedPage(['terms', 'conditions'], loc)

  if (customPage && Array.isArray(customPage.layout) && customPage.layout.length > 0) {
    const hasHero = customPage.layout.some((b: any) => b?.blockType === 'hero')
    return (
      <div className="py-6 space-y-4">
        {!hasHero && (
          <div className="max-w-[1200px] mx-auto px-6 lg:px-10 pt-8">
            <h1 className="font-display font-bold text-3xl md:text-4xl text-primary max-w-3xl">
              {customPage.title}
            </h1>
          </div>
        )}
        <RenderBlocks blocks={customPage.layout} locale={locale} />
      </div>
    )
  }

  return (
    <div className="max-w-[800px] mx-auto px-6 py-16 space-y-6">
      <h1 className="font-display font-bold text-3xl md:text-4xl text-primary">
        {isFr ? 'Conditions d’utilisation' : 'Terms of use'}
      </h1>
      <div className="text-ink leading-relaxed space-y-4 max-w-[68ch]">
        {isFr ? (
          <p>
            En utilisant zawa.rw, vous acceptez de l’utiliser dans le respect de la loi. Les informations sur les biens
            proviennent de ZAWADI HOMES et sont publiées de bonne foi. Les prix, les disponibilités et les détails peuvent
            changer : veuillez les confirmer avant de décider. Les frais de visite et de réservation sont expliqués sur la
            page Frais de visite et de réservation. Tout accord écrit de vente, d’achat ou de location prévaut.
          </p>
        ) : (
          <p>
            By using zawa.rw, you agree to use it lawfully. Property information comes from ZAWADI HOMES and is shown in
            good faith. Prices, availability, and details can change, so please confirm before you decide. Visit and booking
            fees are explained on the Visit and booking fees page. Any written agreement for a sale, purchase, or rental
            takes precedence.
          </p>
        )}
      </div>
    </div>
  )
}
