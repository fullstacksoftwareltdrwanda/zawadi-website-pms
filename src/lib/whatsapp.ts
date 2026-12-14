export interface WhatsAppTemplateVars {
  reference: string
  title: string
  location: string
}

export const DEFAULT_VISIT_TEMPLATE_EN =
  "Hello ZAWADI HOMES, I'd like to arrange a visit to {reference} – {title} in {location}. When can I come?"

export const DEFAULT_VISIT_TEMPLATE_FR =
  'Bonjour ZAWADI HOMES, je souhaiterais organiser une visite de {reference} – {title} à {location}. Quand puis-je venir ?'

export const DEFAULT_BOOKING_TEMPLATE_EN =
  "Hello ZAWADI HOMES, I'd like to book {reference} – {title} in {location}. Please share the booking fee and next steps."

export const DEFAULT_BOOKING_TEMPLATE_FR =
  "Bonjour ZAWADI HOMES, je souhaiterais réserver {reference} – {title} à {location}. Merci de m'indiquer les frais de réservation et les étapes suivantes."

export function sanitizePhoneDigits(phoneNumber: string): string {
  return (phoneNumber || '250788211515').replace(/\D+/g, '') || '250788211515'
}

export function renderWhatsAppMessage(template: string, vars: WhatsAppTemplateVars): string {
  return template
    .replace(/\{reference\}/g, vars.reference)
    .replace(/\{title\}/g, vars.title)
    .replace(/\{location\}/g, vars.location)
}

export function buildWhatsAppUrl(
  whatsappNumber: string,
  template: string,
  vars: WhatsAppTemplateVars
): string {
  const digits = sanitizePhoneDigits(whatsappNumber)
  const message = renderWhatsAppMessage(template, vars)
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export function getGenericWhatsAppUrl(whatsappNumber: string = '250788211515', locale: string = 'en'): string {
  const digits = sanitizePhoneDigits(whatsappNumber)
  const msg =
    locale === 'fr'
      ? 'Bonjour ZAWADI HOMES, je souhaiterais obtenir des renseignements sur vos biens immobiliers.'
      : "Hello ZAWADI HOMES, I'd like to enquire about your properties."
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
}
