import React from 'react'
import { convertCurrency, formatCurrency, type CurrencyCode } from '@/lib/currency'

export function PriceBlock({
  price,
  currency,
  pricePeriod,
  rwfPerUsd = 1400,
  locale = 'en',
  size = 'md',
}: {
  price: number
  currency: CurrencyCode
  pricePeriod: string
  rwfPerUsd?: number
  locale?: string
  size?: 'md' | 'lg'
}) {
  const isFr = locale === 'fr'
  const baseFormatted = formatCurrency(price, currency, locale)
  const converted = convertCurrency(price, currency, rwfPerUsd)
  const convertedFormatted = formatCurrency(converted.amount, converted.currency, locale)

  const periodSuffix =
    pricePeriod === 'monthly'
      ? isFr
        ? ' / mois'
        : ' / month'
      : pricePeriod === 'yearly'
        ? isFr
          ? ' / an'
          : ' / year'
        : ''

  return (
    <div className="space-y-0.5">
      <div
        className={`font-display font-bold text-primary leading-[1.1] tabular-nums ${
          size === 'lg' ? 'text-[26px] md:text-[32px]' : 'text-[21px]'
        }`}
      >
        {baseFormatted}
        {periodSuffix && (
          <span className="text-sm font-normal text-muted">{periodSuffix}</span>
        )}
      </div>
      <div className="text-xs text-muted">
        {isFr ? `Environ ${convertedFormatted}` : `About ${convertedFormatted}`}
        {periodSuffix} · {isFr ? 'taux indicatif' : 'approximate conversion'}
      </div>
    </div>
  )
}
