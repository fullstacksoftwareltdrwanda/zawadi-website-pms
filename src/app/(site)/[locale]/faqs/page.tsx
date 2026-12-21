import React from 'react'
import type { Metadata } from 'next'
import { Link } from '@/i18n/routing'
import { getCachedFaqs } from '@/lib/cms-cache'
import { EmptyState } from '@/components/site/EmptyState'
import { buildAlternates } from '@/lib/seo'

export const revalidate = 300

const CAT_EN: Record<string, string> = {
  general: 'General',
  buying: 'Buying',
  selling: 'Selling',
  renting: 'Renting',
  developments: 'Developments',
}

const CAT_FR: Record<string, string> = {
  general: 'Général',
  buying: 'Acheter',
  selling: 'Vendre',
  renting: 'Louer',
  developments: 'Développements',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isFr = locale === 'fr'
  return {
    title: isFr ? 'Questions fréquentes | ZAWADI HOMES' : 'FAQs | ZAWADI HOMES',
    description: isFr
      ? 'Réponses aux questions courantes sur les visites, frais, locations et achats avec ZAWADI HOMES.'
      : 'Answers to common questions about visits, fees, renting, and buying with ZAWADI HOMES.',
    alternates: buildAlternates('/faqs', '/faq', locale),
  }
}

export default async function FaqsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const isFr = locale === 'fr'
  const faqs = await getCachedFaqs(isFr ? 'fr' : 'en')

  const groups = new Map<string, any[]>()
  for (const faq of faqs) {
    const key = String(faq.category || 'general')
    const list = groups.get(key) || []
    list.push(faq)
    groups.set(key, list)
  }

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <header className="space-y-2">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary">
          {isFr ? 'Questions fréquentes' : 'Frequently asked questions'}
        </h1>
        <p className="text-muted text-base">
          {isFr
            ? 'Réponses claires sur nos visites, locations, achats et projets en cours.'
            : 'Clear answers about property visits, renting, buying, and ongoing developments.'}
        </p>
      </header>

      {faqs.length === 0 ? (
        <EmptyState
          title={isFr ? 'Aucune question ajoutée pour le moment' : 'No FAQs published yet'}
          description={
            isFr
              ? 'Contactez notre équipe pour toute question.'
              : 'Reach out to our team if you have a question.'
          }
        />
      ) : (
        <div className="space-y-8">
          {Array.from(groups.entries()).map(([catKey, items]) => (
            <section key={catKey} className="space-y-3">
              <h2 className="font-display font-semibold text-xl text-primary">
                {isFr ? CAT_FR[catKey] || catKey : CAT_EN[catKey] || catKey}
              </h2>
              <div className="border border-border rounded-[12px] bg-surface divide-y divide-border overflow-hidden">
                {items.map((faq: any) => (
                  <details key={String(faq.id)} className="group">
                    <summary className="px-5 py-4 cursor-pointer list-none flex items-center justify-between gap-4 font-medium text-ink hover:bg-canvas transition-colors duration-150">
                      <span>{faq.question}</span>
                      <span
                        aria-hidden="true"
                        className="text-muted text-lg leading-none transition-transform duration-150 group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <div className="px-5 pb-5 text-sm text-muted leading-relaxed whitespace-pre-line">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="bg-surface border border-border rounded-[12px] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-semibold text-lg text-primary">
            {isFr ? 'Vous avez encore une question ?' : 'Still have a question?'}
          </h2>
          <p className="text-sm text-muted">
            {isFr
              ? 'Écrivez-nous directement pour une réponse rapide.'
              : 'Send us a message and our team will respond.'}
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex items-center justify-center min-h-[42px] px-5 rounded-[8px] bg-primary text-white text-sm font-medium hover:bg-[#0A2A3B]"
        >
          {isFr ? 'Nous contacter' : 'Contact us'}
        </Link>
      </div>
    </div>
  )
}
