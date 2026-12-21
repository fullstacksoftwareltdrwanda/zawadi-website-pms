import * as React from 'react'
import { cn } from '@/lib/cn'

export function ZawaSidebar({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <aside
      className={cn(
        'flex flex-col bg-[#071E2B] text-[#E8EEF2] border-r border-[#12364A] select-none',
        className
      )}
    >
      {children}
    </aside>
  )
}

export function ZawaSidebarGroup({
  label,
  badge,
  children,
}: {
  label: string
  badge?: number
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-3 py-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8AA6B8]">
          {label}
        </span>
        {typeof badge === 'number' && badge > 0 && (
          <span className="inline-flex items-center justify-center rounded-full bg-[#1F6E8C] px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
            {badge}
          </span>
        )}
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  )
}

export function ZawaSidebarItem({
  href,
  label,
  icon,
  active = false,
  badge,
  external = false,
  onClick,
}: {
  href: string
  label: string
  icon?: React.ReactNode
  active?: boolean
  badge?: number
  external?: boolean
  onClick?: () => void
}) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      onClick={onClick}
      className={cn(
        'flex items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-[13px] font-medium transition-colors duration-150',
        active
          ? 'bg-[#1F6E8C] text-white'
          : 'text-[#C6D5DF] hover:bg-white/8 hover:text-white'
      )}
    >
      <span className="flex items-center gap-2.5 min-w-0">
        {icon && <span className="shrink-0 opacity-90">{icon}</span>}
        <span className="truncate">{label}</span>
      </span>
      {typeof badge === 'number' && badge > 0 && (
        <span
          className={cn(
            'inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums shrink-0',
            active ? 'bg-white text-[#071E2B]' : 'bg-[#15455D] text-white'
          )}
        >
          {badge}
        </span>
      )}
    </a>
  )
}

export function ZawaSidebarFooter({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn('border-t border-[#12364A] p-3 space-y-1.5', className)}>{children}</div>
  )
}
