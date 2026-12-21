import * as React from 'react'
import { cn } from '@/lib/cn'

export type ZawaBadgeTone =
  | 'success'
  | 'warning'
  | 'info'
  | 'danger'
  | 'neutral'
  | 'primary'
  | 'solid-dark'
  | 'solid-light'

const TONE_CLASSES: Record<ZawaBadgeTone, string> = {
  success: 'bg-[#E6F4EE] text-[#174F39] border-[#BBDCCB]',
  warning: 'bg-[#FBF3E4] text-[#6B440C] border-[#E8D0A0]',
  info: 'bg-[#E6F0F4] text-[#0F3B4C] border-[#C1DAE4]',
  danger: 'bg-[#FBECE9] text-[#7D291D] border-[#ECC3BC]',
  neutral: 'bg-[#EEF1F3] text-[#3F4D56] border-[#DCE3E7]',
  primary: 'bg-primary text-white border-primary',
  'solid-dark': 'bg-[#071E2B] text-white border-[#13384C]',
  'solid-light': 'bg-surface text-ink border-border',
}

export function ZawaBadge({
  tone = 'neutral',
  dot,
  className,
  children,
}: {
  tone?: ZawaBadgeTone
  dot?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-0.5 text-xs font-semibold leading-5',
        TONE_CLASSES[tone],
        className
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', dot)} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  )
}
