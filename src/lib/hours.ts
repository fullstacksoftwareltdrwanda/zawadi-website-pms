const FR_DAYS: Record<string, string> = {
  monday: 'Lundi',
  tuesday: 'Mardi',
  wednesday: 'Mercredi',
  thursday: 'Jeudi',
  friday: 'Vendredi',
  saturday: 'Samedi',
  sunday: 'Dimanche',
}

export interface OpeningHourEntry {
  day?: string
  open?: string
  close?: string
  closed?: boolean
}

export function formatOpeningHoursSummary(
  openingHours: OpeningHourEntry[] | undefined | null,
  locale: string = 'en'
): string {
  const isFr = locale === 'fr'
  if (!Array.isArray(openingHours) || openingHours.length === 0) {
    return isFr ? '8h00 à 17h00, tous les jours' : '8:00 to 17:00, every day'
  }

  const first = openingHours[0]
  const allSameOpen = openingHours.every(
    (d) => !d.closed && d.open === first?.open && d.close === first?.close
  )

  if (allSameOpen && first?.open && first?.close) {
    return isFr
      ? `${first.open} à ${first.close}, tous les jours`
      : `${first.open} to ${first.close}, every day`
  }

  const openDays = openingHours.filter((d) => !d.closed && d.open && d.close)
  if (openDays.length === 0) {
    return isFr ? 'Sur rendez-vous' : 'By appointment'
  }

  return openDays
    .map((d) => {
      const dayKey = String(d.day || '').toLowerCase()
      const dayLabel = isFr ? FR_DAYS[dayKey] || d.day : d.day
      return `${dayLabel}: ${d.open}–${d.close}`
    })
    .join(' · ')
}

export function formatOpeningHoursDetailed(
  openingHours: OpeningHourEntry[] | undefined | null,
  locale: string = 'en'
): string {
  const isFr = locale === 'fr'
  if (!Array.isArray(openingHours) || openingHours.length === 0) {
    return isFr ? 'Tous les jours, 08:00 à 17:00' : '08:00 to 17:00, every day of the week'
  }

  const first = openingHours[0]
  const allSameOpen = openingHours.every(
    (d) => !d.closed && d.open === first?.open && d.close === first?.close
  )

  if (allSameOpen && first?.open && first?.close) {
    return isFr
      ? `Tous les jours, ${first.open} à ${first.close}`
      : `${first.open} to ${first.close}, every day of the week`
  }

  return openingHours
    .map((d) => {
      const dayKey = String(d.day || '').toLowerCase()
      const dayLabel = isFr ? FR_DAYS[dayKey] || d.day : d.day
      if (d.closed) {
        return `${dayLabel}: ${isFr ? 'Fermé' : 'Closed'}`
      }
      return `${dayLabel}: ${d.open || '08:00'}–${d.close || '17:00'}`
    })
    .join(' | ')
}
