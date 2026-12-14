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
    getCachedPublishedPage(['privacy', 'confidentialite'], loc),
    getCachedSettings(),
  ])

  return buildCmsPageMetadata({
    page,
    settings,
    defaultTitle: isFr ? 'Politique de confidentialité | ZAWADI HOMES' : 'Privacy policy | ZAWADI HOMES',
    defaultDescription: isFr
      ? 'Comment ZAWADI HOMES traite vos coordonnées et protège votre vie privée.'
      : 'How ZAWADI HOMES handles your information with zero advertising or tracking cookies.',
    enPath: '/privacy',
    frPath: '/confidentialite',
    locale,
  })
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const customPage = await getCachedPublishedPage(['privacy', 'confidentialite'], loc)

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
        {isFr ? 'Politique de confidentialité' : 'Privacy policy'}
      </h1>
      <div className="text-ink leading-relaxed space-y-4 max-w-[68ch]">
        {isFr ? (
          <p>
            Nous collectons uniquement le nécessaire : nom, numéro de téléphone, adresse e-mail et message lorsque vous
            nous contactez ou vous inscrivez. Nous comptons aussi les visites d’une manière qui ne vous identifie pas.
            Nous ne vendons pas vos données et n’utilisons ni publicité ni cookies de suivi. Vous pouvez vous désabonner
            de nos e-mails à tout moment. Pour consulter, corriger ou supprimer vos informations, écrivez à info@zawa.rw.
            Les données de visite sont supprimées après 12 mois, et les demandes après 24 mois.
          </p>
        ) : (
          <p>
            We collect only what we need: your name, phone number, email address, and message when you contact us or
            subscribe. We also count visits in a way that does not identify you. We don’t sell your data, and we don’t use
            advertising or tracking cookies. You can unsubscribe from our emails at any time. To see, correct, or delete
            your information, write to info@zawa.rw. Visit records are deleted after 12 months, and enquiries after 24 months.
          </p>
        )}
      </div>
    </div>
  )
}
