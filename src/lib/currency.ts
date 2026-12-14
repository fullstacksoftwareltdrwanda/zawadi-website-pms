export type CurrencyCode = 'RWF' | 'USD'

export function computePriceRwf(
  price: number,
  currency: CurrencyCode,
  rwfPerUsd = 1400
): number {
  const safePrice = Number.isFinite(price) && price > 0 ? price : 0
  const safeRate = Number.isFinite(rwfPerUsd) && rwfPerUsd > 0 ? rwfPerUsd : 1400
  if (currency === 'USD') {
    return Math.round(safePrice * safeRate)
  }
  return Math.round(safePrice)
}

export function convertCurrency(
  price: number,
  fromCurrency: CurrencyCode,
  rwfPerUsd = 1400
): { amount: number; currency: CurrencyCode } {
  const safePrice = Number.isFinite(price) && price > 0 ? price : 0
  const safeRate = Number.isFinite(rwfPerUsd) && rwfPerUsd > 0 ? rwfPerUsd : 1400

  if (fromCurrency === 'USD') {
    return {
      amount: Math.round(safePrice * safeRate),
      currency: 'RWF',
    }
  }
  return {
    amount: Math.round(safePrice / safeRate),
    currency: 'USD',
  }
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  locale: string = 'en'
): string {
  const numberLocale = locale === 'fr' ? 'fr-FR' : 'en-US'
  const rounded = Math.round(amount || 0)
  const formattedNum = new Intl.NumberFormat(numberLocale).format(rounded)

  if (currency === 'USD') {
    return locale === 'fr' ? `${formattedNum} USD` : `$${formattedNum}`
  }
  return `${formattedNum} RWF`
}
