'use client'

import React from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'

export default function AdminLocaleTabs() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const activeLocale = searchParams.get('locale') === 'fr' ? 'fr' : 'en'

  const switchLocale = (targetLocale: 'en' | 'fr') => {
    if (targetLocale === activeLocale) return
    const nextParams = new URLSearchParams(searchParams.toString())
    nextParams.set('locale', targetLocale)
    router.push(`${pathname}?${nextParams.toString()}`)
  }

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '10px 14px',
        marginBottom: '16px',
        backgroundColor: '#F4F6F8',
        border: '1px solid #DCE3E7',
        borderRadius: '8px',
      }}
    >
      <span style={{ fontSize: '13px', fontWeight: 600, color: '#13212A' }}>
        Content version
      </span>
      <div
        role="group"
        aria-label="Content language version"
        style={{
          display: 'inline-flex',
          gap: '4px',
          padding: '3px',
          borderRadius: '8px',
          border: '1px solid #DCE3E7',
          backgroundColor: '#FFFFFF',
        }}
      >
        <button
          type="button"
          onClick={() => switchLocale('en')}
          style={{
            border: 'none',
            borderRadius: '6px',
            padding: '5px 12px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            backgroundColor: activeLocale === 'en' ? '#0F3B4C' : 'transparent',
            color: activeLocale === 'en' ? '#FFFFFF' : '#52626D',
          }}
        >
          English
        </button>
        <button
          type="button"
          onClick={() => switchLocale('fr')}
          style={{
            border: 'none',
            borderRadius: '6px',
            padding: '5px 12px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            backgroundColor: activeLocale === 'fr' ? '#0F3B4C' : 'transparent',
            color: activeLocale === 'fr' ? '#FFFFFF' : '#52626D',
          }}
        >
          French
        </button>
      </div>
    </div>
  )
}
