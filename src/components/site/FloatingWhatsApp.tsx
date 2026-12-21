'use client'

import React from 'react'
import { MessageCircle } from 'lucide-react'
import { usePathname } from '@/i18n/routing'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'

export function FloatingWhatsApp({
  whatsappNumber = '250788211515',
  locale = 'en',
}: {
  whatsappNumber?: string
  locale?: string
}) {
  const pathname = usePathname()
  const isFr = locale === 'fr'

  // Property detail already provides a sticky Visit / Book bottom bar on mobile.
  if (pathname?.startsWith('/properties/')) {
    return null
  }

  return (
    <a
      href={getGenericWhatsAppUrl(whatsappNumber, locale)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={isFr ? 'Écrire sur WhatsApp' : 'Message on WhatsApp'}
      className="md:hidden fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 h-11 w-11 inline-flex items-center justify-center rounded-full bg-primary text-white border border-[#12364A] shadow-md active:translate-y-[1px] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#0A2A3B]"
    >
      <MessageCircle className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
    </a>
  )
}
