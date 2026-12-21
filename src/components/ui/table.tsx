import * as React from 'react'
import { cn } from '@/lib/cn'

export function ZawaTable({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn('w-full overflow-x-auto', className)}>
      <table className="w-full border-collapse text-left text-sm text-ink">{children}</table>
    </div>
  )
}

export function ZawaThead({ children }: { children: React.ReactNode }) {
  return (
    <thead className="border-b border-border bg-canvas text-xs font-semibold uppercase tracking-wider text-muted">
      {children}
    </thead>
  )
}

export function ZawaTbody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-border bg-surface">{children}</tbody>
}

export function ZawaTr({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return <tr className={cn('hover:bg-canvas/70', className)}>{children}</tr>
}

export function ZawaTh({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return <th className={cn('px-4 py-3 font-semibold whitespace-nowrap', className)}>{children}</th>
}

export function ZawaTd({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return <td className={cn('px-4 py-3 align-middle', className)}>{children}</td>
}
