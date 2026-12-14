import React from 'react'
import { ZawaButton } from '@/components/ui/button'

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
    <div className="bg-surface border border-border rounded-[16px] p-10 text-center max-w-xl mx-auto space-y-4">
      <h3 className="font-display font-semibold text-xl text-ink">{title}</h3>
      <p className="text-sm text-muted leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <div className="pt-1">
          <ZawaButton variant="secondary" onClick={onAction}>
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
            className="inline-flex min-h-[44px] items-center justify-center bg-primary text-white px-6 py-2.5 rounded-[10px] text-[15px] font-medium hover:opacity-90 transition-opacity"
          >
            {actionLabel}
          </a>
        </div>
      )}
    </div>
  )
}
