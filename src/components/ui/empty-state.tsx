import * as React from 'react'
import { ZawaButton } from '@/components/ui/button'

export function ZawaEmptyState({
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  compact = false,
}: {
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  actionHref?: string
  compact?: boolean
}) {
  return (
    <div
      className={`bg-surface border border-border rounded-[12px] text-left space-y-3 ${
        compact ? 'p-6' : 'p-8 sm:p-10 max-w-xl'
      }`}
    >
      <h3 className="font-display font-semibold text-lg text-ink">{title}</h3>
      {description && <p className="text-sm text-muted leading-relaxed">{description}</p>}
      {actionLabel && onAction && (
        <div className="pt-1">
          <ZawaButton variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </ZawaButton>
        </div>
      )}
      {actionLabel && actionHref && (
        <div className="pt-1">
          <a
            href={actionHref}
            target={actionHref.startsWith('http') ? '_blank' : undefined}
            rel={actionHref.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-primary bg-surface px-4 py-2 text-sm font-medium text-primary hover:bg-accent-soft transition-colors duration-150"
          >
            {actionLabel}
          </a>
        </div>
      )}
    </div>
  )
}
