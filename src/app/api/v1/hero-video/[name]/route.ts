import { NextRequest, NextResponse } from 'next/server'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'

function getHeroVideosDir(): string {
  return path.resolve(process.env.MEDIA_PUBLIC_DIR || './storage/public-media', 'hero-videos')
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params
  const safeName = path.basename(name || '')
  if (!safeName || !/^hero-[a-zA-Z0-9._-]+\.(mp4|webm)$/.test(safeName)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const dir = getHeroVideosDir()
  const filePath = path.resolve(dir, safeName)
  if (!filePath.startsWith(dir + path.sep)) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 })
  }

  let stat: fs.Stats
  try {
    stat = await fsp.stat(filePath)
  } catch {
    return NextResponse.json({ error: 'Video not found' }, { status: 404 })
  }

  const fileSize = stat.size
  const contentType = safeName.endsWith('.webm') ? 'video/webm' : 'video/mp4'
  const rangeHeader = req.headers.get('range')

  if (rangeHeader) {
    const match = rangeHeader.match(/bytes=(\d+)-(\d*)/)
    if (!match) {
      return new NextResponse(null, { status: 416, headers: { 'Content-Range': `bytes */${fileSize}` } })
    }
    const start = Number.parseInt(match[1], 10)
    const end = match[2] ? Math.min(Number.parseInt(match[2], 10), fileSize - 1) : fileSize - 1
    if (start >= fileSize || start > end) {
      return new NextResponse(null, { status: 416, headers: { 'Content-Range': `bytes */${fileSize}` } })
    }

    const chunkSize = end - start + 1
    const nodeStream = fs.createReadStream(filePath, { start, end })
    const webStream = new ReadableStream({
      start(controller) {
        nodeStream.on('data', (chunk) => controller.enqueue(chunk))
        nodeStream.on('end', () => controller.close())
        nodeStream.on('error', (err) => controller.error(err))
      },
      cancel() {
        nodeStream.destroy()
      },
    })

    return new NextResponse(webStream, {
      status: 206,
      headers: {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(chunkSize),
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  }

  const nodeStream = fs.createReadStream(filePath)
  const webStream = new ReadableStream({
    start(controller) {
      nodeStream.on('data', (chunk) => controller.enqueue(chunk))
      nodeStream.on('end', () => controller.close())
      nodeStream.on('error', (err) => controller.error(err))
    },
    cancel() {
      nodeStream.destroy()
    },
  })

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Length': String(fileSize),
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
