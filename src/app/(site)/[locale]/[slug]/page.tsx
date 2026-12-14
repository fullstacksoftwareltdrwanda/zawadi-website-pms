import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { buildAlternates } from '@/lib/seo'
import { getCachedPublishedPage } from '@/lib/cms-cache'

export const revalidate = 300

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const loc = locale === 'fr' ? 'fr' : 'en'
  const page = await getCachedPublishedPage([slug], loc)
  if (!page) return { title: 'Page not found | ZAWADI HOMES' }
  return {
    title: page.seoTitle || `${page.title} | ZAWADI HOMES`,
    description: page.seoDescription || page.title,
    alternates: buildAlternates(`/${slug}`, `/${slug}`, locale),
  }
}

export default async function CustomCmsPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const loc = locale === 'fr' ? 'fr' : 'en'
  const page = await getCachedPublishedPage([slug], loc)

  if (!page) {
    notFound()
  }

  return (
    <div className="py-6">
      <RenderBlocks blocks={page.layout as any[]} locale={locale} />
    </div>
  )
}
