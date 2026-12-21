'use client'

import React from 'react'
import { usePathname } from '@/i18n/routing'
import { NewsletterForm } from './NewsletterForm'

export function FooterNewsletterGate({ locale }: { locale: string }) {
  const pathname = usePathname()
  const isFr = locale === 'fr'

  // Home page already renders the primary #nl-consent-main newsletter band right above the footer.
  if (pathname === '/') {
    return null
  }

  return (
    <div className="bg-surface text-ink border border-border rounded-[12px] p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
      <div className="space-y-1 max-w-md">
        <h3 className="font-display font-semibold text-base text-primary">
          {isFr ? 'Recevez les nouvelles annonces par e-mail' : 'Get new listings by email'}
        </h3>
        <p className="text-xs text-muted">
          {isFr
            ? 'Nous vous enverrons d’abord un lien de confirmation.'
            : 'We’ll send a confirmation link first.'}
        </p>
      </div>
      <div className="w-full lg:max-w-md">
        <NewsletterForm locale={locale} compact />
      </div>
    </div>
  )
}
