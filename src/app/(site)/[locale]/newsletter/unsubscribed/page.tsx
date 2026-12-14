import React from 'react'
import { Link } from '@/i18n/routing'

export default async function NewsletterUnsubscribedPage({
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
          {isFr ? 'Vous êtes désinscrit' : 'You have unsubscribed'}
        </h1>
        <p className="text-ink leading-relaxed">
          {isFr
            ? 'Vous ne recevrez plus nos bulletins par e-mail. Vous pouvez vous réinscrire à tout moment sur le site.'
            : 'You will no longer receive listing newsletters by email. You are welcome back any time.'}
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
