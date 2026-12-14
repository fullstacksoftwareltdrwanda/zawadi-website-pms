import { NextRequest, NextResponse } from 'next/server'
import { getCachedLocations } from '@/lib/cms-cache'

export async function GET(req: NextRequest) {
  try {
    const parent = req.nextUrl.searchParams.get('parent') || ''
    const level = req.nextUrl.searchParams.get('level') || ''
    const items = await getCachedLocations(parent, level)

    return NextResponse.json(
      { items },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      }
    )
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
