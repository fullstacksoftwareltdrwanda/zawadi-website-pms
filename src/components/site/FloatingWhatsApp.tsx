import React from 'react'
import { MessageCircle } from 'lucide-react'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'

export function FloatingWhatsApp({
  whatsappNumber = '250788211515',
  locale = 'en',
}: {
  whatsappNumber?: string
  locale?: string
}) {
  const isFr = locale === 'fr'
  const url = getGenericWhatsAppUrl(whatsappNumber, locale)

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={isFr ? 'Écrivez-nous sur WhatsApp' : 'Message us on WhatsApp'}
      className="hidden md:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2.5 bg-primary text-white px-5 min-h-[48px] rounded-full shadow-md hover:opacity-92 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <MessageCircle className="w-5 h-5 text-accent" />
      <span className="text-sm font-medium">{isFr ? 'WhatsApp' : 'WhatsApp us'}</span>
    </a>
  )
}
