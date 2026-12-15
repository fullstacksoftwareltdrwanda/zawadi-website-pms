import React from 'react'

type StatusKey =
  | 'available'
  | 'reserved'
  | 'under_construction'
  | 'sold'
  | 'occupied'
  | 'inactive'

const STATUS_STYLE: Record<StatusKey, { bg: string; dot: string }> = {
  available: { bg: 'bg-[#2E7D5B]/12', dot: 'bg-[#2E7D5B]' },
  reserved: { bg: 'bg-[#C98A2B]/12', dot: 'bg-[#C98A2B]' },
  under_construction: { bg: 'bg-[#3D6A99]/12', dot: 'bg-[#3D6A99]' },
  sold: { bg: 'bg-[#B5523B]/12', dot: 'bg-[#B5523B]' },
  occupied: { bg: 'bg-[#8A949C]/12', dot: 'bg-[#8A949C]' },
  inactive: { bg: 'bg-[#8A949C]/12', dot: 'bg-[#8A949C]' },
}

const LABELS_EN: Record<StatusKey, string> = {
  available: 'Available',
  reserved: 'Reserved',
  under_construction: 'Under construction',
  sold: 'Sold',
  occupied: 'Occupied',
  inactive: 'Inactive',
}

const LABELS_FR: Record<StatusKey, string> = {
  available: 'Disponible',
  reserved: 'Réservé',
  under_construction: 'En construction',
  sold: 'Vendu',
  occupied: 'Occupé',
  inactive: 'Inactif',
}

export function StatusBadge({
  status,
  locale,
  elevated = false,
}: {
  status: string
  locale: string
  elevated?: boolean
}) {
  const key = (status in STATUS_STYLE ? status : 'available') as StatusKey
  const style = STATUS_STYLE[key]
  const label = locale === 'fr' ? LABELS_FR[key] : LABELS_EN[key]

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-ink ${
        elevated
          ? 'bg-surface/95 backdrop-blur-sm border border-border shadow-sm'
          : style.bg
      }`}
    >
      <span className={`w-2 h-2 rounded-full ${style.dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
}
