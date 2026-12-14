import * as React from 'react'
import { cn } from '@/lib/cn'

type ZawaButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline'
type ZawaButtonSize = 'default' | 'sm' | 'lg' | 'icon'

export interface ZawaButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ZawaButtonVariant
  size?: ZawaButtonSize
}

const VARIANT_CLASSES: Record<ZawaButtonVariant, string> = {
  primary: 'bg-primary text-white border border-primary hover:opacity-90',
  secondary: 'bg-surface text-primary border border-primary hover:bg-canvas',
  outline: 'bg-surface text-ink border border-border hover:bg-canvas',
  ghost: 'bg-transparent text-ink border border-transparent hover:bg-canvas',
}

const SIZE_CLASSES: Record<ZawaButtonSize, string> = {
  default: 'min-h-[44px] px-5 py-2.5 text-[15px]',
  sm: 'min-h-[40px] px-3.5 py-2 text-sm',
  lg: 'min-h-[48px] px-7 py-3 text-base',
  icon: 'h-11 w-11 p-0',
}

export function ZawaButton({
  className,
  variant = 'primary',
  size = 'default',
  type = 'button',
  ...props
}: ZawaButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-[10px] font-medium transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  )
}
