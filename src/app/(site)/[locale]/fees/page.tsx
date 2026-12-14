import React from 'react'
import type { Metadata } from 'next'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { buildCmsPageMetadata } from '@/lib/pages'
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
    getCachedPublishedPage(['fees', 'frais'], loc),
    getCachedSettings(),
  ])

  return buildCmsPageMetadata({
    page,
    settings,
    defaultTitle: isFr
      ? 'Frais de visite et de réservation | ZAWADI HOMES'
      : 'Visit and booking fees | ZAWADI HOMES',
    defaultDescription: isFr
      ? 'Conditions de remboursement et d’annulation des frais de visite et de réservation.'
      : 'Refunds, cancellations, and terms for visit fees and booking fees at ZAWADI HOMES.',
    enPath: '/fees',
    frPath: '/frais',
    locale,
  })
}

export default async function FeesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const [customPage, settings] = await Promise.all([
    getCachedPublishedPage(['fees', 'frais'], loc),
    getCachedSettings(),
  ])
  const whatsappNumber = (settings as any)?.whatsappNumber || '250788211515'

  if (customPage && Array.isArray(customPage.layout) && customPage.layout.length > 0) {
    const hasHero = customPage.layout.some((b: any) => b?.blockType === 'hero')
    return (
      <div className="py-6 space-y-6">
        {!hasHero && (
          <div className="max-w-[1200px] mx-auto px-6 lg:px-10 pt-8">
            <h1 className="font-display font-bold text-3xl md:text-4xl text-primary leading-tight max-w-3xl">
              {customPage.title}
            </h1>
          </div>
        )}
        <RenderBlocks blocks={customPage.layout} locale={locale} />
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 pb-10">
          <a
            href={getGenericWhatsAppUrl(whatsappNumber, locale)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center bg-primary text-white px-7 rounded-[10px] text-sm font-medium hover:opacity-90 transition-opacity"
          >
            {isFr ? 'Écrivez-nous sur WhatsApp' : 'Message us on WhatsApp'}
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-[800px] mx-auto px-6 py-16 space-y-8">
      <h1 className="font-display font-bold text-3xl md:text-4xl text-primary leading-tight">
        {isFr
          ? 'Frais de visite et de réservation : remboursements et annulations'
          : 'Visit and booking fees: refunds and cancellations'}
      </h1>

      <div className="space-y-6 text-ink leading-relaxed max-w-[68ch]">
        {isFr ? (
          <>
            <section className="space-y-3">
              <h2 className="font-display font-semibold text-xl text-primary">Frais de visite</h2>
              <p>
                Les frais de visite couvrent l&apos;organisation et la visite accompagnée d&apos;un bien.
                Le montant est indiqué sur la page de chaque bien avant que vous nous contactiez.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted">
                <li>Annulation au moins 24 heures avant la visite : remboursement intégral.</li>
                <li>Annulation plus tard, ou absence sans prévenir : les frais ne sont pas remboursés.</li>
                <li>Si ZAWADI HOMES annule une visite : remboursement intégral.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-semibold text-xl text-primary">Frais de réservation</h2>
              <p>
                Les frais de réservation réservent un bien précis pour vous pendant que nous finalisons les démarches.
                Nous confirmons la réservation sur WhatsApp, et le bien vous est alors réservé. Les frais sont payés
                en personne, et vous recevez un reçu écrit.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted">
                <li>Si le bien n&apos;est plus disponible avant notre confirmation : remboursement intégral.</li>
                <li>Si vous annulez avant notre confirmation : remboursement intégral.</li>
                <li>
                  Après confirmation, les frais de réservation ne sont remboursés que si ZAWADI HOMES ne peut pas
                  finaliser la vente ou la location pour des raisons qui relèvent de notre fait.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-semibold text-xl text-primary">
                Comment annuler ou demander un remboursement
              </h2>
              <p>
                Écrivez-nous sur WhatsApp au +250 788 211 515 avec votre nom et la référence du bien. Nous confirmons
                par écrit sur WhatsApp. Les remboursements sont versés en personne ou par mobile money dans un délai de 5 jours ouvrables.
              </p>
              <p className="text-xs text-muted">
                Ces conditions ne concernent que les frais de visite et de réservation. Tout accord écrit de vente,
                d&apos;achat ou de location prévaut.
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-3">
              <h2 className="font-display font-semibold text-xl text-primary">Visit fee</h2>
              <p>
                A visit fee covers the arrangement and accompanied viewing of a property. Each property page
                shows its fee before you contact us.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted">
                <li>Cancel at least 24 hours before the visit: full refund.</li>
                <li>Cancel later, or do not attend without notice: the fee is not refunded.</li>
                <li>If ZAWADI HOMES cancels a visit: full refund.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-semibold text-xl text-primary">Booking fee</h2>
              <p>
                A booking fee reserves a specific property for you while we complete the paperwork. We confirm
                the booking on WhatsApp, and the property is then reserved for you. The fee is paid in person, and you receive a written receipt.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted">
                <li>If the property becomes unavailable before we confirm the booking: full refund.</li>
                <li>If you cancel before we confirm the booking: full refund.</li>
                <li>
                  After confirmation, the booking fee is refunded only if ZAWADI HOMES cannot complete the sale or rental
                  for reasons on our side.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-semibold text-xl text-primary">
                How to cancel or request a refund
              </h2>
              <p>
                Message us on WhatsApp at +250 788 211 515 with your name and the property reference. We confirm in writing
                on WhatsApp. Refunds are paid in person or by mobile money within 5 working days.
              </p>
              <p className="text-xs text-muted">
                These terms cover visit and booking fees only. Any written agreement for a sale, purchase, or rental takes precedence.
              </p>
            </section>
          </>
        )}

        <div className="pt-4">
          <a
            href={getGenericWhatsAppUrl(whatsappNumber, locale)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center bg-primary text-white px-7 rounded-[10px] text-sm font-medium hover:opacity-90 transition-opacity"
          >
            {isFr ? 'Écrivez-nous sur WhatsApp' : 'Message us on WhatsApp'}
          </a>
        </div>
      </div>
    </div>
  )
}
