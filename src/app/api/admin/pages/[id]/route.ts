import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

function textToLexical(raw: string) {
  const paragraphs = raw
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)

  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: (paragraphs.length > 0 ? paragraphs : ['']).map((text) => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        textFormat: 0,
        children: [
          {
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text,
            type: 'text',
            version: 1,
          },
        ],
      })),
    },
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  try {
    const { id } = await context.params
    const body = await req.json()
    const locale = body.locale === 'fr' ? 'fr' : 'en'

    const existing = await auth.payload.findByID({
      collection: 'pages',
      id,
      locale,
      depth: 0,
      overrideAccess: true,
    })

    if (!existing) {
      return NextResponse.json({ error: 'Page not found.' }, { status: 404 })
    }

    const layout: any[] = Array.isArray((existing as any).layout)
      ? JSON.parse(JSON.stringify((existing as any).layout))
      : []

    if (Array.isArray(body.blocks)) {
      for (const patch of body.blocks) {
        const block = layout[patch.index]
        if (!block) continue
        if (block.blockType === 'hero') {
          if (typeof patch.heading === 'string') block.heading = patch.heading.trim()
          if (typeof patch.text === 'string') block.text = patch.text
          if (typeof patch.primaryButtonText === 'string') {
            block.primaryButtonText = patch.primaryButtonText.trim()
          }
          if (typeof patch.secondaryButtonText === 'string') {
            block.secondaryButtonText = patch.secondaryButtonText.trim()
          }
          if ('imageId' in patch) {
            block.image = patch.imageId ? ( /^\d+$/.test(String(patch.imageId)) ? Number(patch.imageId) : patch.imageId ) : null
          }
        } else if (block.blockType === 'prose' && typeof patch.proseText === 'string') {
          block.body = textToLexical(patch.proseText)
        } else if (block.blockType === 'ctaBanner') {
          if (typeof patch.heading === 'string') block.heading = patch.heading.trim()
          if (typeof patch.text === 'string') block.text = patch.text
          if (typeof patch.buttonLabel === 'string') block.buttonLabel = patch.buttonLabel.trim()
        } else if (typeof patch.heading === 'string' && 'heading' in block) {
          block.heading = patch.heading.trim()
        }
      }
    }

    const updated = await auth.payload.update({
      collection: 'pages',
      id,
      locale,
      user: auth.user,
      overrideAccess: true,
      data: {
        ...(typeof body.title === 'string' && body.title.trim() ? { title: body.title.trim() } : {}),
        layout,
        _status: 'published',
      } as any,
    })

    return NextResponse.json({ id: updated.id, ok: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not save page changes.') },
      { status: 400 }
    )
  }
}
