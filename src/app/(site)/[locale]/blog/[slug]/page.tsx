import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { Link } from '@/i18n/routing'
import { getCachedPostBySlug } from '@/lib/cms-cache'
import { extractMediaSources } from '@/lib/media-utils'
import { toVirtualTourEmbedUrl } from '@/lib/validators'
import { buildAlternates } from '@/lib/seo'

export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const isFr = locale === 'fr'
  const post = await getCachedPostBySlug(slug, isFr ? 'fr' : 'en')
  if (!post) {
    return { title: isFr ? 'Article introuvable | ZAWADI HOMES' : 'Article not found | ZAWADI HOMES' }
  }
  const title = typeof post.title === 'string' ? post.title : slug
  return {
    title: `${title} | ZAWADI HOMES`,
    description: typeof post.excerpt === 'string' ? post.excerpt : undefined,
    alternates: buildAlternates(`/blog/${slug}`, `/blog/${slug}`, locale),
  }
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const isFr = locale === 'fr'
  const post = await getCachedPostBySlug(slug, isFr ? 'fr' : 'en')
  if (!post) notFound()

  const title = typeof post.title === 'string' ? post.title : slug
  const coverSrc = extractMediaSources(post.cover, title)
  const embedUrl = toVirtualTourEmbedUrl(post.youtubeUrl)
  const dateStr = post.publishedAt || post.createdAt
  const formattedDate = dateStr
    ? new Date(dateStr).toLocaleDateString(isFr ? 'fr-FR' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : ''
  const paragraphs = String(post.content || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <article className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        <span>{isFr ? 'Retour aux articles' : 'Back to blog'}</span>
      </Link>

      <header className="space-y-3">
        <div className="text-sm text-muted">
          {post.authorName || 'ZAWADI HOMES'}
          {formattedDate ? ` · ${formattedDate}` : ''}
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary leading-tight">
          {title}
        </h1>
        {post.excerpt && <p className="text-lg text-muted leading-relaxed">{post.excerpt}</p>}
      </header>

      {coverSrc?.cardUrl && (
        <div className="aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-border bg-canvas">
          <img src={coverSrc.cardUrl} alt={title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="space-y-5 text-base text-ink leading-relaxed">
        {paragraphs.map((para, i) => (
          <p key={i} className="whitespace-pre-line">
            {para}
          </p>
        ))}
      </div>

      {Array.isArray(post.gallery) && post.gallery.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {post.gallery.map((row: any, idx: number) => {
            const img = extractMediaSources(row?.photo, title)
            if (!img?.cardUrl) return null
            return (
              <div
                key={idx}
                className="aspect-[4/3] overflow-hidden rounded-[10px] border border-border bg-canvas"
              >
                <img src={img.cardUrl} alt={img.alt} className="w-full h-full object-cover" />
              </div>
            )
          })}
        </div>
      )}

      {embedUrl && (
        <div className="aspect-video w-full rounded-[12px] overflow-hidden border border-border bg-ink/5">
          <iframe
            src={embedUrl}
            title={title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {post.instagramUrl && (
        <div className="pt-2">
          <a
            href={post.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <span>{isFr ? 'Voir sur Instagram' : 'View on Instagram'}</span>
            <ExternalLink className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      )}
    </article>
  )
}
