import React from 'react'
import type { Metadata } from 'next'
import { ContactForm } from '@/components/site/ContactForm'
import { MapView } from '@/components/site/MapView'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { ArchitecturalBackdrop } from '@/components/site/ArchitecturalBackdrop'
import { buildRealEstateAgentJsonLd } from '@/lib/seo'
import { buildCmsPageMetadata } from '@/lib/pages'
import { formatOpeningHoursDetailed } from '@/lib/hours'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'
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
    getCachedPublishedPage(['contact'], loc),
    getCachedSettings(),
  ])

  return buildCmsPageMetadata({
    page,
    settings,
    defaultTitle: 'Contact | ZAWADI HOMES',
    defaultDescription: isFr
      ? 'Écrivez-nous sur WhatsApp, appelez-nous ou envoyez-nous un message. Ouverts tous les jours de 8h00 à 17h00.'
      : "Message us on WhatsApp, call us, or send us a message. We're open every day, from 8:00 to 17:00.",
    enPath: '/contact',
    frPath: '/contact',
    locale,
  })
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const [settings, cmsPage] = await Promise.all([
    getCachedSettings(),
    getCachedPublishedPage(['contact'], loc),
  ])

  const addressText = settings?.addressText || 'Kigali, Rwanda'
  const callNumber = settings?.callNumber || '+250 788 211 515'
  const whatsappNumber = settings?.whatsappNumber || '250788211515'
  const email = settings?.email || 'info@zawa.rw'
  const hoursDetailed = formatOpeningHoursDetailed(settings?.openingHours, locale)
  const centreLat = typeof settings?.mapCentreLat === 'number' ? settings.mapCentreLat : -1.9441
  const centreLng = typeof settings?.mapCentreLng === 'number' ? settings.mapCentreLng : 30.0619
  const instagramUrl = settings?.instagramUrl?.trim()
  const tiktokUrl = settings?.tiktokUrl?.trim()
  const whatsappUrl = getGenericWhatsAppUrl(whatsappNumber, locale)

  const extraBlocks = Array.isArray(cmsPage?.layout)
    ? cmsPage.layout.filter((b: any) => b?.blockType !== 'contactDetails')
    : []

  // Show map pin when specific non-default location or coordinates configured (Section 9.3)
  const hasExplicitLocation =
    addressText !== 'Kigali, Rwanda' ||
    (typeof settings?.mapCentreLat === 'number' &&
      (settings.mapCentreLat !== -1.9441 || settings.mapCentreLng !== 30.0619))

  const jsonLd = buildRealEstateAgentJsonLd(settings)

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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
        <div className="relative z-10 max-w-[1200px] mx-auto px-6 lg:px-10 space-y-3">
          <div className="w-10 h-1 rounded-full bg-[#C9A66B]" aria-hidden="true" />
          <h1 className="font-display font-bold text-3xl md:text-5xl text-white max-w-2xl">
            {cmsPage?.title || (isFr ? 'Contacter ZAWADI HOMES' : 'Contact ZAWADI HOMES')}
          </h1>
          <p className="text-base md:text-lg text-white/85 max-w-2xl">
            {isFr
              ? 'Écrivez-nous sur WhatsApp, appelez-nous ou envoyez-nous un message. Nous sommes ouverts tous les jours, de 8h00 à 17h00.'
              : 'Message us on WhatsApp, call us, or send us a message. We’re open every day, from 8:00 to 17:00.'}
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12 space-y-12">

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: details and map */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-surface border border-border p-6 sm:p-8 rounded-[16px] shadow-sm space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <h2 className="text-xs uppercase font-semibold text-muted tracking-wider mb-1">
                  WhatsApp
                </h2>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base font-medium text-primary hover:underline"
                >
                  {callNumber}
                </a>
              </div>
              <div>
                <h2 className="text-xs uppercase font-semibold text-muted tracking-wider mb-1">
                  {isFr ? 'Téléphone' : 'Call'}
                </h2>
                <a
                  href={`tel:${callNumber.replace(/\s+/g, '')}`}
                  className="text-base font-medium text-ink hover:underline"
                >
                  {callNumber}
                </a>
              </div>
              <div>
                <h2 className="text-xs uppercase font-semibold text-muted tracking-wider mb-1">
                  Email
                </h2>
                <a href={`mailto:${email}`} className="text-base font-medium text-ink hover:underline">
                  {email}
                </a>
              </div>
              <div>
                <h2 className="text-xs uppercase font-semibold text-muted tracking-wider mb-1">
                  {isFr ? 'Adresse' : 'Address'}
                </h2>
                <p className="text-ink">{addressText}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <h2 className="text-xs uppercase font-semibold text-muted tracking-wider mb-2">
                {isFr ? 'Horaires d’ouverture' : 'Opening hours'}
              </h2>
              <p className="text-sm text-ink">{hoursDetailed}</p>
            </div>

            {(instagramUrl || tiktokUrl) && (
              <div className="pt-4 border-t border-border flex flex-wrap gap-3">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center px-5 rounded-[10px] border border-primary text-primary text-sm font-medium hover:bg-canvas"
                  >
                    Instagram
                  </a>
                )}
                {tiktokUrl && (
                  <a
                    href={tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center px-5 rounded-[10px] border border-primary text-primary text-sm font-medium hover:bg-canvas"
                  >
                    TikTok
                  </a>
                )}
              </div>
            )}
          </div>

          <MapView
            pins={
              hasExplicitLocation
                ? [
                    {
                      id: 'office',
                      slug: '',
                      title: 'ZAWADI HOMES',
                      lat: centreLat,
                      lng: centreLng,
                      locationText: addressText,
                    },
                  ]
                : []
            }
            centreLat={centreLat}
            centreLng={centreLng}
            zoom={12}
            locale={locale}
            heightClass="h-[300px]"
            showTextList={false}
          />
        </div>

        {/* Right: form */}
        <div className="lg:col-span-6 bg-surface border border-border p-6 sm:p-8 rounded-[16px] shadow-sm">
          <h2 className="font-display font-semibold text-2xl text-primary mb-6">
            {isFr ? 'Envoyez-nous un message' : 'Send us a message'}
          </h2>
          <ContactForm locale={locale} />
        </div>
      </div>

      {extraBlocks.length > 0 && <RenderBlocks blocks={extraBlocks} locale={locale} />}
      </div>
    </div>
  )
}
