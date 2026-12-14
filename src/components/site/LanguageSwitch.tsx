'use client'

import React from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { usePathname, useRouter } from '@/i18n/routing'

export function LanguageSwitch({ currentLocale }: { currentLocale: string }) {
  const pathname = usePathname()
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()

  const switchLocale = (newLocale: 'en' | 'fr') => {
    const query: Record<string, string> = {}
    searchParams.forEach((value, key) => {
      query[key] = value
    })

    const cleanParams: Record<string, string | string[]> = {}
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (k !== 'locale' && v !== undefined) {
          cleanParams[k] = v
        }
      }
    }

    router.replace(
      {
        pathname: pathname as any,
        ...(Object.keys(cleanParams).length > 0 ? { params: cleanParams } : {}),
        ...(Object.keys(query).length > 0 ? { query } : {}),
      } as any,
      { locale: newLocale }
    )
  }

  return (
    <div
      className="inline-flex items-center text-sm font-medium border border-border rounded-[10px] p-1 bg-canvas"
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => switchLocale('en')}
        className={`min-h-[34px] px-2.5 rounded-[7px] transition-colors cursor-pointer ${
          currentLocale === 'en' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
        }`}
        aria-current={currentLocale === 'en' ? 'page' : undefined}
      >
        EN
      </button>
      <span className="text-border px-1" aria-hidden="true">
        |
      </span>
      <button
        type="button"
        onClick={() => switchLocale('fr')}
        className={`min-h-[34px] px-2.5 rounded-[7px] transition-colors cursor-pointer ${
          currentLocale === 'fr' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
        }`}
        aria-current={currentLocale === 'fr' ? 'page' : undefined}
      >
        FR
      </button>
    </div>
  )
}
