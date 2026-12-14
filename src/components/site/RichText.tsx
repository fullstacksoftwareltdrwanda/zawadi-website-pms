import React from 'react'
import { lexicalOrTextToHtml } from '@/lib/lexical'

export function RichText({ content, className }: { content: unknown; className?: string }) {
  const html = lexicalOrTextToHtml(content)
  if (!html) return null
  return (
    <div
      className={className || 'text-ink leading-relaxed max-w-[68ch] space-y-3'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
