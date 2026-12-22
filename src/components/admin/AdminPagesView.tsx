import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import AdminPagesClient, { type SimplePageBlock, type SimplePageDoc } from './AdminPagesClient'

function lexicalToPlainText(lexical: any): string {
  const children = lexical?.root?.children
  if (!Array.isArray(children)) return ''
  return children
    .map((node: any) =>
      Array.isArray(node?.children)
        ? node.children.map((c: any) => c?.text || '').join('')
        : ''
    )
    .filter(Boolean)
    .join('\n\n')
}

function extractBlocks(layout: any): SimplePageBlock[] {
  if (!Array.isArray(layout)) return []
  return layout.map((b: any, index: number) => ({
    index,
    blockType: String(b.blockType || 'section'),
    heading: typeof b.heading === 'string' ? b.heading : '',
    text: typeof b.text === 'string' ? b.text : '',
    primaryButtonText: typeof b.primaryButtonText === 'string' ? b.primaryButtonText : '',
    secondaryButtonText: typeof b.secondaryButtonText === 'string' ? b.secondaryButtonText : '',
    buttonLabel: typeof b.buttonLabel === 'string' ? b.buttonLabel : '',
    proseText: b.blockType === 'prose' ? lexicalToPlainText(b.body) : '',
  }))
}

export default async function AdminPagesView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult?.req?.user
  const payload = initPageResult?.req?.payload
  if (!user || !payload) redirect('/zawa/admin/login')

  const [enRes, frRes] = await Promise.all([
    payload.find({ collection: 'pages', locale: 'en', sort: 'slug', limit: 50, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'pages', locale: 'fr', sort: 'slug', limit: 50, depth: 0, overrideAccess: true }),
  ])

  const frMap = new Map<string, any>()
  for (const doc of frRes.docs as any[]) frMap.set(String(doc.id), doc)

  const pages: SimplePageDoc[] = enRes.docs.map((p: any) => {
    const fr = frMap.get(String(p.id))
    return {
      id: String(p.id),
      slug: String(p.slug || ''),
      en: {
        title: typeof p.title === 'string' ? p.title : '',
        blocks: extractBlocks(p.layout),
      },
      fr: {
        title: typeof fr?.title === 'string' ? fr.title : '',
        blocks: extractBlocks(fr?.layout),
      },
    }
  })

  const activeSlug = typeof searchParams?.slug === 'string' ? searchParams.slug : pages[0]?.slug || 'home'

  return (
    <DefaultTemplate
      i18n={initPageResult.req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={user}
      viewActions={payload.config.admin?.components?.actions}
      visibleEntities={initPageResult.visibleEntities}
    >
      <AdminPagesClient initialPages={pages} initialSlug={activeSlug} />
    </DefaultTemplate>
  )
}
