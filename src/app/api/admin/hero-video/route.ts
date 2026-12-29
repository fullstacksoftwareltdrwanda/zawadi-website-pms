import { NextRequest, NextResponse } from 'next/server'
import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

const MAX_VIDEO_BYTES = 60 * 1024 * 1024 // 60 MB
const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mp4',
}

function getHeroVideosDir(): string {
  return path.resolve(process.env.MEDIA_PUBLIC_DIR || './storage/public-media', 'hero-videos')
}

async function removeOldHeroFile(oldUrl: unknown) {
  if (typeof oldUrl !== 'string' || !oldUrl.startsWith('/api/v1/hero-video/')) return
  const oldName = path.basename(oldUrl.slice('/api/v1/hero-video/'.length))
  if (!oldName || oldName.includes('..')) return
  const oldPath = path.resolve(getHeroVideosDir(), oldName)
  if (!oldPath.startsWith(getHeroVideosDir() + path.sep)) return
  await fs.unlink(oldPath).catch(() => {})
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  try {
    const formData = await req.formData()
    const file = formData.get('video')

    if (!file || !(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'Choose an MP4 or WebM video file.' }, { status: 400 })
    }
    if (file.size > MAX_VIDEO_BYTES) {
      return NextResponse.json({ error: 'Video exceeds the 60 MB upload limit.' }, { status: 400 })
    }

    const lowerName = (file.name || '').toLowerCase()
    const ext =
      ALLOWED_MIME_TO_EXT[file.type] ||
      (lowerName.endsWith('.webm') ? '.webm' : lowerName.endsWith('.mp4') || lowerName.endsWith('.mov') ? '.mp4' : '')

    if (!ext) {
      return NextResponse.json(
        { error: 'Only MP4, MOV, or WebM video files are supported.' },
        { status: 400 }
      )
    }

    const dir = getHeroVideosDir()
    await fs.mkdir(dir, { recursive: true })

    const existingSettings: any = await auth.payload
      .findGlobal({ slug: 'settings', overrideAccess: true })
      .catch(() => null)

    const filename = `hero-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`
    const targetPath = path.resolve(dir, filename)
    const buffer = Buffer.from(await file.arrayBuffer())
    await fs.writeFile(targetPath, buffer)

    const heroVideoUrl = `/api/v1/hero-video/${filename}`

    await auth.payload.updateGlobal({
      slug: 'settings',
      user: auth.user,
      overrideAccess: true,
      data: { heroVideoUrl } as any,
    })

    await removeOldHeroFile(existingSettings?.heroVideoUrl)
    safeRevalidateTags(CACHE_TAGS.settings)

    return NextResponse.json({ heroVideoUrl }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not upload welcome video.') },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  try {
    const existingSettings: any = await auth.payload
      .findGlobal({ slug: 'settings', overrideAccess: true })
      .catch(() => null)

    await auth.payload.updateGlobal({
      slug: 'settings',
      user: auth.user,
      overrideAccess: true,
      data: { heroVideoUrl: '' } as any,
    })

    await removeOldHeroFile(existingSettings?.heroVideoUrl)
    safeRevalidateTags(CACHE_TAGS.settings)

    return NextResponse.json({ heroVideoUrl: '' })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not reset welcome video.') },
      { status: 500 }
    )
  }
}
