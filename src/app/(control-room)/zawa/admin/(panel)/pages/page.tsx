import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import AdminPagesClient, {
  type SimplePageBlock,
  type SimplePageDoc,
} from '@/components/admin/AdminPagesClient'

export const dynamic = 'force-dynamic'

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

export default async function ControlRoomPagesPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>
}) {
  const { payload } = await requireControlRoomUser()
  const sp = await searchParams

  const [enRes, frRes] = await Promise.all([
    payload.find({
      collection: 'pages',
      locale: 'en',
      sort: 'slug',
      limit: 50,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'pages',
      locale: 'fr',
      sort: 'slug',
      limit: 50,
      depth: 0,
      overrideAccess: true,
    }),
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

  const activeSlug = typeof sp?.slug === 'string' ? sp.slug : pages[0]?.slug || 'home'
  return <AdminPagesClient initialPages={pages} initialSlug={activeSlug} />
}
