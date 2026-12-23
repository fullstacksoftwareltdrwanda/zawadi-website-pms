import { NextRequest, NextResponse } from 'next/server'
import { getCachedPropertiesSearch, getCachedSettings } from '@/lib/cms-cache'

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const locale = sp.get('locale') === 'fr' ? 'fr' : 'en'
    const page = Math.max(1, Number.parseInt(sp.get('page') || '1', 10) || 1)
    const rawLimit = Number.parseInt(sp.get('limit') || '12', 10) || 12
    const limit = Math.min(24, Math.max(1, rawLimit))
    const sortParam = sp.get('sort') || 'featured'

    const [propsRes, settings] = await Promise.all([
      getCachedPropertiesSearch({
        locale,
        category: sp.get('category') || undefined,
        type: sp.get('type') || undefined,
        district: sp.get('district') || undefined,
        sector: sp.get('sector') || undefined,
        maxPriceRwf: sp.get('maxPriceRwf') || undefined,
        status: sp.get('status') || undefined,
        beds: sp.get('beds') || undefined,
        baths: sp.get('baths') || undefined,
        ref: sp.get('ref') || undefined,
        sort: sortParam,
        page,
        limit,
      }),
      getCachedSettings(),
    ])

    return NextResponse.json(
      {
        items: propsRes.docs,
        totalDocs: propsRes.totalDocs,
        totalPages: propsRes.totalPages,
        page: propsRes.page,
        limit: propsRes.limit,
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
      { error: err.message || 'Unable to load properties.' },
      { status: 500 }
    )
  }
}
