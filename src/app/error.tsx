'use client'

import React from 'react'
import Link from 'next/link'

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: '#F6F7F5', color: '#1E2A32', fontFamily: 'sans-serif', margin: 0 }}>
        <main style={{ maxWidth: '640px', margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '28px', color: '#0F3B4C', marginBottom: '12px' }}>
            Something went wrong
          </h1>
          <p style={{ color: '#5F6B73', lineHeight: 1.6, marginBottom: '24px' }}>
            We could not load this page right now. Try refreshing, search available properties, or return home.
          </p>
          <form action="/properties" method="GET" style={{ display: 'flex', gap: '8px', maxWidth: '400px', margin: '0 auto 24px' }}>
            <input
              type="text"
              name="district"
              placeholder="Search district"
              style={{ flex: 1, minHeight: '44px', padding: '0 12px', borderRadius: '10px', border: '1px solid #E3E7E4', background: '#FFFFFF' }}
            />
            <button
              type="submit"
              style={{ minHeight: '44px', padding: '0 18px', borderRadius: '10px', border: 'none', background: '#0F3B4C', color: '#FFFFFF', cursor: 'pointer' }}
            >
              Search
            </button>
          </form>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={reset}
              style={{ minHeight: '44px', padding: '0 20px', borderRadius: '10px', border: '1px solid #0F3B4C', background: '#FFFFFF', color: '#0F3B4C', cursor: 'pointer' }}
            >
              Try again
            </button>
            <Link
              href="/properties"
              style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', padding: '0 20px', borderRadius: '10px', background: '#0F3B4C', color: '#FFFFFF', textDecoration: 'none' }}
            >
              Properties
            </Link>
            <Link
              href="/"
              style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', padding: '0 20px', borderRadius: '10px', border: '1px solid #E3E7E4', background: '#FFFFFF', color: '#1E2A32', textDecoration: 'none' }}
            >
              Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  )
}
