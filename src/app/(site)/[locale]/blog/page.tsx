import React from 'react'
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/routing'
import { getCachedPosts } from '@/lib/cms-cache'
import { extractMediaSources } from '@/lib/media-utils'
import { EmptyState } from '@/components/site/EmptyState'
import { buildAlternates } from '@/lib/seo'

export const revalidate = 300

const CAT_EN: Record<string, string> = {
  news: 'Market news',
  guides: 'Guides',
  design: 'Interior & design',
  rental: 'Rentals',
}

const CAT_FR: Record<string, string> = {
  news: 'Actualités',
  guides: 'Guides',
  design: 'Design intérieur',
  rental: 'Locations',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isFr = locale === 'fr'
  return {
    title: isFr ? 'Blog | ZAWADI HOMES' : 'Blog | ZAWADI HOMES',
    description: isFr
      ? 'Conseils immobiliers, analyses du marché et guides à Kigali.'
      : 'Real estate guides, Kigali market updates, and housing advice.',
    alternates: buildAlternates('/blog', '/blog', locale),
  }
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const isFr = locale === 'fr'
  const posts = await getCachedPosts(isFr ? 'fr' : 'en', 24)

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <header className="space-y-2 max-w-2xl">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary">
          {isFr ? 'Articles et guides' : 'Articles and guides'}
        </h1>
        <p className="text-muted text-base">
          {isFr
            ? 'Informations pratiques pour acheter, vendre ou louer à Kigali et au Rwanda.'
            : 'Practical notes on buying, selling, and renting in Kigali and across Rwanda.'}
        </p>
      </header>

      {posts.length === 0 ? (
        <EmptyState
          title={isFr ? 'Aucun article publié pour le moment' : 'No articles published yet'}
          description={
            isFr
              ? 'Revenez bientôt pour de nouveaux guides immobiliers.'
              : 'Check back soon for new housing and market guides.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post: any) => {
            const title = typeof post.title === 'string' ? post.title : post.slug
            const src = extractMediaSources(post.cover, title)
            const catLabel = isFr
              ? CAT_FR[post.category] || post.category
              : CAT_EN[post.category] || post.category
            const dateStr = post.publishedAt || post.createdAt
            const formattedDate = dateStr
              ? new Date(dateStr).toLocaleDateString(isFr ? 'fr-FR' : 'en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : ''

            return (
              <article
                key={String(post.id)}
                className="group bg-surface border border-border rounded-[12px] overflow-hidden flex flex-col"
              >
                <Link
                  href={{ pathname: '/blog/[slug]', params: { slug: post.slug } } as any}
                  className="block aspect-[16/10] overflow-hidden bg-canvas"
                >
                  {src?.cardUrl ? (
                    <img
                      src={src.cardUrl}
                      alt={title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-muted uppercase tracking-wider">
                      ZAWADI HOMES
                    </div>
                  )}
                </Link>
                <div className="p-5 flex-1 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-muted">
                    <span className="font-medium text-primary">{catLabel}</span>
                    {formattedDate && <span>{formattedDate}</span>}
                  </div>
                  <h2 className="font-display font-semibold text-lg text-ink leading-snug">
                    <Link
                      href={{ pathname: '/blog/[slug]', params: { slug: post.slug } } as any}
                      className="hover:text-primary transition-colors duration-150"
                    >
                      {title}
                    </Link>
                  </h2>
                  {post.excerpt && (
                    <p className="text-sm text-muted leading-relaxed line-clamp-3 flex-1">
                      {post.excerpt}
                    </p>
                  )}
                  <Link
                    href={{ pathname: '/blog/[slug]', params: { slug: post.slug } } as any}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline pt-1"
                  >
                    <span>{isFr ? "Lire l'article" : 'Read article'}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
