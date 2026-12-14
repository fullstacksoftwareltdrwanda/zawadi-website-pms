import React from 'react'
import { Link } from '@/i18n/routing'
import { ChevronRight } from 'lucide-react'

export function Breadcrumbs({
  items,
}: {
  items: Array<{ label: string; href?: any }>
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1
          return (
            <li key={idx} className="inline-flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className="w-4 h-4 text-muted/70" aria-hidden="true" />}
              {item.href && !isLast ? (
                <Link href={item.href} className="hover:text-primary transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span className={isLast ? 'text-ink font-medium' : ''}>{item.label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
