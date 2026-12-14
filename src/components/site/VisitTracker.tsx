'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

export function VisitTracker({ locale }: { locale: string }) {
  const pathname = usePathname()
  const lastTrackedPath = useRef<string>('')

  useEffect(() => {
    if (!pathname || pathname === lastTrackedPath.current) return
    lastTrackedPath.current = pathname

    const controller = new AbortController()
    const sendVisit = () => {
      fetch('/api/v1/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        keepalive: true,
        body: JSON.stringify({
          path: pathname,
          locale: locale === 'fr' ? 'fr' : 'en',
          referrer: typeof document !== 'undefined' ? document.referrer || null : null,
        }),
      }).catch(() => {})
    }

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const idleId = (window as any).requestIdleCallback(sendVisit, { timeout: 2000 })
      return () => {
        ;(window as any).cancelIdleCallback(idleId)
        controller.abort()
      }
    }

    const timer = setTimeout(sendVisit, 600)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [pathname, locale])

  return null
}
