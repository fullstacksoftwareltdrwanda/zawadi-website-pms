import * as React from 'react'
import { cn } from '@/lib/cn'

type ZawaButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger'
type ZawaButtonSize = 'default' | 'sm' | 'lg' | 'icon'

export interface ZawaButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ZawaButtonVariant
  size?: ZawaButtonSize
}

const VARIANT_CLASSES: Record<ZawaButtonVariant, string> = {
  primary: 'bg-primary text-white border border-primary hover:bg-[#0A2A3B]',
  secondary: 'bg-surface text-primary border border-primary hover:bg-accent-soft',
  accent: 'bg-accent text-white border border-accent hover:bg-[#185770]',
  outline: 'bg-surface text-ink border border-border hover:bg-canvas',
  ghost: 'bg-transparent text-ink border border-transparent hover:bg-canvas',
  danger: 'bg-[#A63A2B] text-white border border-[#A63A2B] hover:bg-[#8E3022]',
}

const SIZE_CLASSES: Record<ZawaButtonSize, string> = {
  default: 'min-h-[44px] px-5 py-2.5 text-[15px]',
  sm: 'min-h-[36px] px-3.5 py-1.5 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-base',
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
        'inline-flex items-center justify-center gap-2 rounded-[8px] font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-[1px] cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  )
}
