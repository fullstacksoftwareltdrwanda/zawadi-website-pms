import React from 'react'
import { Link } from '@/i18n/routing'

export default async function NewsletterConfirmedPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const isFr = locale === 'fr'

  return (
    <div className="max-w-[680px] mx-auto px-6 py-20 text-center space-y-6">
      <div className="bg-surface border border-border rounded-[16px] p-10 shadow-sm space-y-4">
        <h1 className="font-display font-bold text-3xl text-primary">
          {isFr ? 'Inscription confirmée' : 'Subscription confirmed'}
        </h1>
        <p className="text-ink leading-relaxed">
          {isFr
            ? 'Votre adresse e-mail est confirmée. Vous recevrez nos nouvelles annonces immobilières et actualités de ZAWADI HOMES.'
            : 'Your email address is confirmed. You will receive new property listings and updates from ZAWADI HOMES.'}
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/properties"
            className="min-h-[44px] inline-flex items-center px-6 rounded-[10px] bg-primary text-white text-sm font-medium"
          >
            {isFr ? 'Voir les biens' : 'Browse properties'}
          </Link>
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center px-6 rounded-[10px] border border-primary text-primary text-sm font-medium"
          >
            {isFr ? 'Retour à l’accueil' : 'Return home'}
          </Link>
        </div>
      </div>
    </div>
  )
}
