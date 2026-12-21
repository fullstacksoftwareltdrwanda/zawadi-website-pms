'use client'

import * as React from 'react'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { Check, ChevronDown, X } from 'lucide-react'
import { cn } from '@/lib/cn'

export function ZawaCard({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-[12px] border border-border bg-surface text-ink', className)}
      {...props}
    />
  )
}

export function ZawaInput({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full min-h-[44px] rounded-[8px] border border-border bg-surface px-3.5 py-2 text-[15px] text-ink placeholder:text-muted transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        className
      )}
      {...props}
    />
  )
}

export function ZawaSelect({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'w-full min-h-[44px] rounded-[8px] border border-border bg-surface px-3 py-2 text-[15px] text-ink transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer',
        className
      )}
      {...props}
    />
  )
}

export function ZawaTextarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'w-full min-h-[112px] rounded-[8px] border border-border bg-surface px-3.5 py-2.5 text-[15px] text-ink placeholder:text-muted transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        className
      )}
      {...props}
    />
  )
}

export function ZawaSkeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-[8px] bg-border/60', className)} />
}

export function ZawaCheckbox({
  checked,
  onCheckedChange,
  id,
  required,
  ariaDescribedBy,
}: {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  id: string
  required?: boolean
  ariaDescribedBy?: string
}) {
  return (
    <CheckboxPrimitive.Root
      id={id}
      checked={checked}
      required={required}
      aria-describedby={ariaDescribedBy}
      onCheckedChange={(val) => onCheckedChange(Boolean(val))}
      className="h-5 w-5 shrink-0 rounded-[4px] border border-primary/50 bg-surface flex items-center justify-center data-[state=checked]:bg-primary data-[state=checked]:text-white transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
    >
      <CheckboxPrimitive.Indicator>
        <Check className="h-3.5 w-3.5" strokeWidth={2} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export function ZawaModal({
  open,
  onOpenChange,
  title,
  children,
  drawer = false,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: React.ReactNode
  drawer?: boolean
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="zawa-overlay-enter fixed inset-0 z-50 bg-[#071E2B]/65" />
        <DialogPrimitive.Content
          className={cn(
            'zawa-sheet-enter fixed z-50 bg-surface text-ink shadow-md focus:outline-none',
            drawer
              ? 'inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-[16px] border-t border-border p-6'
              : 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] max-w-5xl max-h-[90vh] overflow-y-auto rounded-[12px] border border-border p-4 sm:p-6'
          )}
        >
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-border mb-4">
            <DialogPrimitive.Title className="font-display font-semibold text-lg text-primary">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="Close"
              className="h-10 w-10 rounded-[8px] border border-border flex items-center justify-center text-ink hover:bg-canvas transition-colors duration-150 cursor-pointer"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </DialogPrimitive.Close>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export function ZawaAccordionList({
  items,
}: {
  items: Array<{ id: string; question: string; answer: string }>
}) {
  return (
    <AccordionPrimitive.Root type="single" collapsible className="space-y-2">
      {items.map((item) => (
        <AccordionPrimitive.Item
          key={item.id}
          value={item.id}
          className="rounded-[12px] border border-border bg-surface px-5"
        >
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger className="flex w-full min-h-[48px] items-center justify-between gap-4 py-4 text-left font-display font-semibold text-ink hover:text-primary cursor-pointer group">
              <span>{item.question}</span>
              <ChevronDown
                className="h-5 w-5 shrink-0 text-muted transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[state=open]:rotate-180"
                strokeWidth={1.75}
              />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="pb-4 text-sm text-muted leading-relaxed">
            {item.answer}
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  )
}
