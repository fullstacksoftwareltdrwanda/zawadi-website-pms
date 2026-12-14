import { NextRequest, NextResponse } from 'next/server'
import { getCachedPropertyMapPins, getCachedSettings } from '@/lib/cms-cache'

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const locale = sp.get('locale') === 'fr' ? 'fr' : 'en'

    const [pins, settings] = await Promise.all([
      getCachedPropertyMapPins(locale, {
        category: sp.get('category') || undefined,
        type: sp.get('type') || undefined,
        district: sp.get('district') || undefined,
        sector: sp.get('sector') || undefined,
        maxPriceRwf: sp.get('maxPriceRwf') || undefined,
        status: sp.get('status') || undefined,
      }),
      getCachedSettings(),
    ])

    return NextResponse.json(
      {
        pins,
        rwfPerUsd: (settings as any)?.rwfPerUsd || 1400,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
        },
      }
    )
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Unable to load map pins.' },
      { status: 500 }
    )
  }
}
