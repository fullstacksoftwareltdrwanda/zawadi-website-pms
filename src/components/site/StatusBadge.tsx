import React from 'react'
import { ZawaBadge, type ZawaBadgeTone } from '@/components/ui/badge'

type StatusKey =
  | 'available'
  | 'reserved'
  | 'under_construction'
  | 'sold'
  | 'occupied'
  | 'inactive'

const STATUS_CONFIG: Record<StatusKey, { tone: ZawaBadgeTone; dot: string }> = {
  available: { tone: 'success', dot: 'bg-[#216E50]' },
  reserved: { tone: 'warning', dot: 'bg-[#8A5A12]' },
  under_construction: { tone: 'info', dot: 'bg-[#1F6E8C]' },
  sold: { tone: 'danger', dot: 'bg-[#A63A2B]' },
  occupied: { tone: 'neutral', dot: 'bg-[#5C6B75]' },
  inactive: { tone: 'neutral', dot: 'bg-[#5C6B75]' },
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
  const key = (status in STATUS_CONFIG ? status : 'available') as StatusKey
  const config = STATUS_CONFIG[key]
  const label = locale === 'fr' ? LABELS_FR[key] : LABELS_EN[key]

  return (
    <ZawaBadge
      tone={elevated ? 'solid-light' : config.tone}
      dot={config.dot}
      className={elevated ? 'shadow-sm' : undefined}
    >
      {label}
    </ZawaBadge>
  )
}
