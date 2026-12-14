function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function sanitizeHref(url: string): string {
  if (!url) return '#'
  const trimmed = url.trim()
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('/')
  ) {
    return escapeHtml(trimmed)
  }
  return '#'
}

function serializeNodesToHtml(nodes: any[]): string {
  if (!Array.isArray(nodes)) return ''

  return nodes
    .map((node) => {
      if (!node) return ''
      if (node.type === 'text') {
        let content = escapeHtml(node.text || '')
        const format = Number(node.format || 0)
        if (format & 1) content = `<strong>${content}</strong>`
        if (format & 2) content = `<em>${content}</em>`
        if (format & 8) content = `<u>${content}</u>`
        if (format & 16) content = `<code>${content}</code>`
        return content
      }
      if (node.type === 'linebreak') {
        return '<br />'
      }
      const childrenHtml = serializeNodesToHtml(node.children || [])
      switch (node.type) {
        case 'paragraph':
          return `<p style="margin:0 0 12px 0;line-height:1.6;">${childrenHtml}</p>`
        case 'heading': {
          const tag = ['h1', 'h2', 'h3', 'h4'].includes(node.tag) ? node.tag : 'h2'
          return `<${tag} style="margin:20px 0 8px 0;color:#0F3B4C;font-weight:600;">${childrenHtml}</${tag}>`
        }
        case 'list': {
          const tag = node.listType === 'number' ? 'ol' : 'ul'
          return `<${tag} style="margin:0 0 12px 0;padding-left:20px;">${childrenHtml}</${tag}>`
        }
        case 'listitem':
          return `<li style="margin:4px 0;">${childrenHtml}</li>`
        case 'quote':
          return `<blockquote style="border-left:3px solid #C9A66B;padding-left:12px;margin:12px 0;color:#5F6B73;">${childrenHtml}</blockquote>`
        case 'link':
        case 'autolink': {
          const href = sanitizeHref(node.fields?.url || node.url || '')
          return `<a href="${href}" style="color:#0F3B4C;text-decoration:underline;">${childrenHtml}</a>`
        }
        default:
          return childrenHtml
      }
    })
    .join('')
}

function serializeNodesToText(nodes: any[]): string {
  if (!Array.isArray(nodes)) return ''
  return nodes
    .map((node) => {
      if (!node) return ''
      if (node.type === 'text') return node.text || ''
      if (node.type === 'linebreak') return '\n'
      const inner = serializeNodesToText(node.children || [])
      if (node.type === 'paragraph' || node.type === 'heading' || node.type === 'quote') {
        return `${inner}\n\n`
      }
      if (node.type === 'listitem') {
        return `- ${inner}\n`
      }
      return inner
    })
    .join('')
}

export function lexicalOrTextToHtml(input: unknown): string {
  if (!input) return ''
  if (typeof input === 'string') {
    return input
      .split(/\n{2,}/)
      .map((p) => `<p style="margin:0 0 12px 0;line-height:1.6;">${escapeHtml(p).replace(/\n/g, '<br />')}</p>`)
      .join('')
  }
  if (typeof input === 'object' && (input as any).root?.children) {
    return serializeNodesToHtml((input as any).root.children)
  }
  return ''
}

export function lexicalOrTextToPlain(input: unknown): string {
  if (!input) return ''
  if (typeof input === 'string') return input
  if (typeof input === 'object' && (input as any).root?.children) {
    return serializeNodesToText((input as any).root.children).trim()
  }
  return ''
}
