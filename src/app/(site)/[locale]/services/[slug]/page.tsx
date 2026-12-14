import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Link } from '@/i18n/routing'
import { Breadcrumbs } from '@/components/site/Breadcrumbs'
import { RichText } from '@/components/site/RichText'
import { buildAlternates } from '@/lib/seo'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'
import { getCachedServiceBySlug, getCachedSettings } from '@/lib/cms-cache'

export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const loc = locale === 'fr' ? 'fr' : 'en'
  const service = await getCachedServiceBySlug(slug, loc)
  if (!service) return { title: 'Service not found | ZAWADI HOMES' }
  return {
    title: `${service.title} | ZAWADI HOMES`,
    description: service.summary,
    alternates: buildAlternates(`/services/${slug}`, `/services/${slug}`, locale),
  }
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const isFr = locale === 'fr'
  const loc = isFr ? 'fr' : 'en'

  const [service, settings] = await Promise.all([
    getCachedServiceBySlug(slug, loc),
    getCachedSettings(),
  ])
  if (!service) notFound()

  const whatsappUrl = getGenericWhatsAppUrl((settings as any)?.whatsappNumber, locale)

  return (
    <div className="max-w-[900px] mx-auto px-6 py-12 space-y-10">
      <Breadcrumbs
        items={[
          { label: isFr ? 'Accueil' : 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: service.title },
        ]}
      />

      <div className="space-y-4">
        <h1 className="font-display font-bold text-3xl md:text-5xl text-primary leading-tight">
          {service.title}
        </h1>
        <p className="text-lg text-muted leading-relaxed">{service.summary}</p>
      </div>

      {service.body && (
        <div className="bg-surface border border-border rounded-[16px] p-6 sm:p-8">
          <RichText content={service.body} />
        </div>
      )}

      {/* Talk to us section (Section 9.3) */}
      <div className="bg-primary text-white rounded-[16px] p-8 space-y-4">
        <h2 className="font-display font-semibold text-2xl">
          {isFr ? 'Parlons de votre besoin' : 'Talk to us'}
        </h2>
        <p className="text-white/85 text-sm leading-relaxed max-w-xl">
          {isFr
            ? 'Écrivez-nous sur WhatsApp pour une réponse directe ou utilisez notre formulaire de contact pour demander un rendez-vous.'
            : 'Message us on WhatsApp for direct advice or send us a message to arrange a meeting.'}
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center px-6 rounded-[10px] bg-surface text-primary font-medium text-sm"
          >
            {isFr ? 'Écrivez-nous sur WhatsApp' : 'Message us on WhatsApp'}
          </a>
          <Link
            href="/contact"
            className="min-h-[44px] inline-flex items-center px-6 rounded-[10px] border border-white/40 text-white font-medium text-sm"
          >
            {isFr ? 'Formulaire de contact' : 'Contact form'}
          </Link>
        </div>
      </div>
    </div>
  )
}
