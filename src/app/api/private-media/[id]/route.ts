import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { promises as fs } from 'node:fs'
import path from 'node:path'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const payload = await getPayload({ config })

  // Check authenticated admin session via headers (Section 8.5)
  const { user } = await payload.auth({ headers: req.headers })

  if (!user || user.mustChangePassword) {
    return NextResponse.json(
      { error: 'Unauthorized access to private document.' },
      { status: 401 }
    )
  }

  try {
    const requestedCollection = req.nextUrl.searchParams.get('collection')
    const searchOrder: Array<'documents' | 'media'> =
      requestedCollection === 'media'
        ? ['media']
        : requestedCollection === 'documents'
          ? ['documents']
          : ['documents', 'media']

    let fileDoc: any = null
    let foundIn: 'documents' | 'media' | null = null

    for (const col of searchOrder) {
      const candidate = await payload
        .findByID({ collection: col, id, overrideAccess: true })
        .catch(() => null)
      if (candidate) {
        fileDoc = candidate
        foundIn = col
        break
      }
    }

    if (!fileDoc || !fileDoc.filename) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    const privateDir = path.resolve(process.env.MEDIA_PRIVATE_DIR || './storage/private-media')
    const safeFilename = path.basename(fileDoc.filename)
    const filePath = path.resolve(privateDir, safeFilename)

    if (!filePath.startsWith(privateDir + path.sep) && filePath !== privateDir) {
      return NextResponse.json({ error: 'Invalid file path' }, { status: 400 })
    }

    let fileBuffer: Buffer
    try {
      fileBuffer = await fs.readFile(filePath)
    } catch {
      return NextResponse.json({ error: 'File missing from storage' }, { status: 404 })
    }

    const mimeType = fileDoc.mimeType || 'application/octet-stream'
    const disposition = foundIn === 'documents' ? 'attachment' : 'inline'

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `${disposition}; filename="${safeFilename.replace(/"/g, '')}"`,
        'Cache-Control': 'private, no-cache, no-store, must-revalidate',
      },
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}
