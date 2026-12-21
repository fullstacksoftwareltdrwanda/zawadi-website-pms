import React from 'react'
import { ZawaEmptyState } from '@/components/ui/empty-state'

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
}: {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  actionHref?: string
}) {
  return (
    <ZawaEmptyState
      title={title}
      description={description}
      actionLabel={actionLabel}
      onAction={onAction}
      actionHref={actionHref}
    />
  )
}
