import React from 'react'
import { Link } from '@/i18n/routing'
import { formatCurrency, type CurrencyCode } from '@/lib/currency'

export function FeeBlock({
  visitFee = 0,
  bookingFee = 0,
  feeCurrency = 'RWF',
  locale = 'en',
}: {
  visitFee?: number | null
  bookingFee?: number | null
  feeCurrency?: CurrencyCode
  locale?: string
}) {
  const isFr = locale === 'fr'
  const visitText =
    visitFee && visitFee > 0
      ? formatCurrency(visitFee, feeCurrency, locale)
      : isFr
        ? 'Sans frais de visite'
        : 'No visit fee'

  const bookingText =
    bookingFee && bookingFee > 0
      ? formatCurrency(bookingFee, feeCurrency, locale)
      : isFr
        ? 'Sans frais de réservation'
        : 'No booking fee'

  return (
    <div className="bg-canvas border border-border rounded-[12px] p-4 space-y-2 text-sm">
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted">{isFr ? 'Frais de visite' : 'Visit fee'}</span>
        <span className="font-medium text-ink">{visitText}</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted">{isFr ? 'Frais de réservation' : 'Booking fee'}</span>
        <span className="font-medium text-ink">{bookingText}</span>
      </div>
      <div className="pt-1 border-t border-border/70">
        <Link href="/fees" className="text-xs font-medium text-primary hover:underline">
          {isFr
            ? 'Voir les conditions de frais et de remboursement'
            : 'Read visit and booking fee terms'}
        </Link>
      </div>
    </div>
  )
}
