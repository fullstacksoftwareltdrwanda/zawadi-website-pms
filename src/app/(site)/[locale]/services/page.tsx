import React from 'react'
import type { Metadata } from 'next'
import { ServiceCard } from '@/components/site/ContentCards'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { ArchitecturalBackdrop } from '@/components/site/ArchitecturalBackdrop'
import { buildCmsPageMetadata } from '@/lib/pages'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'
import { Link } from '@/i18n/routing'
import {
  getCachedPublishedPage,
  getCachedServices,
  getCachedSettings,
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
    getCachedPublishedPage(['services'], loc),
    getCachedSettings(),
  ])

  return buildCmsPageMetadata({
    page,
    settings,
    defaultTitle: isFr ? 'Nos services | ZAWADI HOMES' : 'Our services | ZAWADI HOMES',
    defaultDescription: isFr
      ? 'Vente, location, investissement, gestion immobilière, promotion, évaluation et recherche de terrains au Rwanda.'
      : 'Sales, rentals, investment advice, property management, development, valuation, and land sourcing across Rwanda.',
    enPath: '/services',
    frPath: '/services',
    locale,
  })
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const [services, cmsPage, settings] = await Promise.all([
    getCachedServices(loc, 20),
    getCachedPublishedPage(['services'], loc),
    getCachedSettings(),
  ])
  const whatsappNumber = (settings as any)?.whatsappNumber || '250788211515'

  const extraBlocks = Array.isArray(cmsPage?.layout)
    ? cmsPage.layout.filter((b: any) => b?.blockType !== 'servicesGrid')
    : []

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#082430] via-[#0F3B4C] to-[#154A5E] text-white border-b border-border py-12 md:py-14">
        <ArchitecturalBackdrop
          variant="villa"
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
            {cmsPage?.title || (isFr ? 'Nos services' : 'Our services')}
          </h1>
          <p className="text-white/85 text-lg max-w-2xl">
            {isFr
              ? 'Un accompagnement clair et rigoureux pour chaque projet immobilier à Kigali et dans tout le Rwanda.'
              : 'Practical, transparent real estate services across Kigali and Rwanda.'}
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((srv) => (
            <ServiceCard key={String(srv.id)} service={srv} locale={locale} />
          ))}
        </div>

        {extraBlocks.length > 0 && <RenderBlocks blocks={extraBlocks} locale={locale} />}

        <div className="relative overflow-hidden bg-primary text-white rounded-[20px] p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md">
          <ArchitecturalBackdrop
            variant="skyline"
            className="absolute inset-0 w-full h-full opacity-30"
            imgClassName="object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0F3B4C]/95 via-[#0F3B4C]/88 to-[#0F3B4C]/60"
          />
          <div className="relative z-10 space-y-1 max-w-xl">
            <h2 className="font-display font-semibold text-2xl">
              {isFr ? 'Parlons de votre projet' : 'Talk to us about your property goals'}
            </h2>
            <p className="text-white/90 text-sm">
              {isFr
                ? 'Écrivez-nous directement sur WhatsApp ou envoyez-nous un message.'
                : 'Message us directly on WhatsApp or send us an enquiry through our contact page.'}
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap gap-3">
            <a
              href={getGenericWhatsAppUrl(whatsappNumber, locale)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center px-6 rounded-[10px] bg-surface text-primary font-medium text-sm hover:bg-canvas"
            >
              {isFr ? 'WhatsApp' : 'Message us on WhatsApp'}
            </a>
            <Link
              href="/contact"
              className="min-h-[44px] inline-flex items-center px-6 rounded-[10px] border border-white/40 text-white font-medium text-sm hover:bg-white/10"
            >
              {isFr ? 'Contact' : 'Contact form'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
