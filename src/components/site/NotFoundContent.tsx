'use client'

import React from 'react'
import { useLocale } from 'next-intl'
import { Link } from '@/i18n/routing'
import { HomeSearch } from '@/components/site/HomeSearch'

export function NotFoundContent({
  districts = [],
}: {
  districts?: Array<{ id: string | number; name: string; slug: string }>
}) {
  const locale = useLocale()
  const isFr = locale === 'fr'

  return (
    <div className="max-w-[900px] mx-auto px-6 py-20 space-y-10 text-center">
      <div className="space-y-3">
        <h1 className="font-display font-bold text-3xl md:text-5xl text-primary">
          {isFr ? 'Page introuvable' : 'Page not found'}
        </h1>
        <p className="text-muted max-w-lg mx-auto">
          {isFr
            ? "La page demandée est introuvable. Recherchez parmi nos biens disponibles ou retournez à l'accueil."
            : 'The page you are looking for could not be found. Search our available properties or return to the home page.'}
        </p>
      </div>

      <HomeSearch locale={locale} districts={districts} />

      <div className="flex flex-wrap justify-center gap-3">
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
          {isFr ? 'Accueil' : 'Home'}
        </Link>
      </div>
    </div>
  )
}
