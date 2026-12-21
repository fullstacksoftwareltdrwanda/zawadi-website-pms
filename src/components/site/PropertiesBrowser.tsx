'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from '@/i18n/routing'
import { LayoutGrid, Map as MapIcon, SlidersHorizontal, RotateCcw } from 'lucide-react'
import { PropertyCard } from './PropertyCard'
import { MapView, type MapPinItem } from './MapView'
import { EmptyState } from './EmptyState'
import { ZawaButton } from '@/components/ui/button'
import { ZawaInput, ZawaModal, ZawaSelect } from '@/components/ui/primitives'

interface LocationOption {
  id: string | number
  name: string
  slug: string
}

const DEFAULT_STATUSES = ['available', 'reserved', 'under_construction']

export function PropertiesBrowser({
  locale,
  districts,
  initialItems,
  initialTotalDocs,
  initialTotalPages,
  initialPage,
  initialFilters,
  initialMapPins,
  rwfPerUsd = 1400,
}: {
  locale: string
  districts: LocationOption[]
  initialItems: any[]
  initialTotalDocs: number
  initialTotalPages: number
  initialPage: number
  initialFilters: {
    category: string
    type: string
    district: string
    sector: string
    maxPriceRwf: string
    status: string
    sort: string
  }
  initialMapPins: MapPinItem[]
  rwfPerUsd?: number
}) {
  const isFr = locale === 'fr'
  const router = useRouter()

  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [sectors, setSectors] = useState<LocationOption[]>([])

  const [category, setCategory] = useState(initialFilters.category || 'all')
  const [type, setType] = useState(initialFilters.type || 'all')
  const [district, setDistrict] = useState(initialFilters.district || 'all')
  const [sector, setSector] = useState(initialFilters.sector || 'all')
  const [priceCurrency, setPriceCurrency] = useState<'RWF' | 'USD'>('RWF')
  const [maxPriceInput, setMaxPriceInput] = useState(initialFilters.maxPriceRwf || '')
  const [statuses, setStatuses] = useState<string[]>(() =>
    initialFilters.status
      ? initialFilters.status.split(',').filter((s) => DEFAULT_STATUSES.includes(s))
      : [...DEFAULT_STATUSES]
  )
  const [sort, setSort] = useState(initialFilters.sort || 'featured')

  useEffect(() => {
    if (!district || district === 'all') {
      setSectors([])
      setSector('all')
      return
    }

    let cancelled = false
    fetch(`/api/v1/locations?parent=${encodeURIComponent(district)}&level=sector`)
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((json) => {
        if (!cancelled) {
          setSectors(Array.isArray(json.items) ? json.items : [])
        }
      })
      .catch(() => {
        if (!cancelled) setSectors([])
      })

    return () => {
      cancelled = true
    }
  }, [district])

  const pushFiltersToUrl = (overrides?: Partial<{
    category: string
    type: string
    district: string
    sector: string
    maxPriceInput: string
    priceCurrency: 'RWF' | 'USD'
    statuses: string[]
    sort: string
    page: number
  }>) => {
    const nextCat = overrides?.category ?? category
    const nextType = overrides?.type ?? type
    const nextDist = overrides?.district ?? district
    const nextSec = overrides?.sector ?? sector
    const nextMaxRaw = overrides?.maxPriceInput ?? maxPriceInput
    const nextCurr = overrides?.priceCurrency ?? priceCurrency
    const nextStat = overrides?.statuses ?? statuses
    const nextSort = overrides?.sort ?? sort
    const nextPage = overrides?.page ?? 1

    const query: Record<string, string> = {}
    if (nextCat && nextCat !== 'all') query.category = nextCat
    if (nextType && nextType !== 'all') query.type = nextType
    if (nextDist && nextDist !== 'all') query.district = nextDist
    if (nextDist !== 'all' && nextSec && nextSec !== 'all') query.sector = nextSec

    const numPrice = Number(nextMaxRaw)
    if (Number.isFinite(numPrice) && numPrice > 0) {
      const rwfVal = nextCurr === 'USD' ? Math.round(numPrice * rwfPerUsd) : Math.round(numPrice)
      query.maxPriceRwf = String(rwfVal)
    }

    if (nextStat.length > 0 && nextStat.length < DEFAULT_STATUSES.length) {
      query.status = nextStat.join(',')
    }

    if (nextSort && nextSort !== 'featured') query.sort = nextSort
    if (nextPage > 1) query.page = String(nextPage)

    router.push({ pathname: '/properties', query } as any)
  }

  const resetFilters = () => {
    setCategory('all')
    setType('all')
    setDistrict('all')
    setSector('all')
    setMaxPriceInput('')
    setPriceCurrency('RWF')
    setStatuses([...DEFAULT_STATUSES])
    setSort('featured')
    router.push('/properties')
    setMobileFiltersOpen(false)
  }

  const toggleStatus = (val: string) => {
    const next = statuses.includes(val)
      ? statuses.filter((s) => s !== val)
      : [...statuses, val]
    const safeNext = next.length > 0 ? next : [val]
    setStatuses(safeNext)
    if (!mobileFiltersOpen) {
      pushFiltersToUrl({ statuses: safeNext, page: 1 })
    }
  }

  const statusLabels: Record<string, string> = {
    available: isFr ? 'Disponible' : 'Available',
    reserved: isFr ? 'Réservé' : 'Reserved',
    under_construction: isFr ? 'En construction' : 'Under construction',
  }

  const hasActiveFilters =
    category !== 'all' ||
    type !== 'all' ||
    district !== 'all' ||
    Boolean(maxPriceInput) ||
    statuses.length < DEFAULT_STATUSES.length ||
    sort !== 'featured'

  const renderDrawerForm = () => (
    <div className="space-y-4">
      <div>
        <label
          htmlFor="filters-drawer-category"
          className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1"
        >
          {isFr ? 'Catégorie' : 'Category'}
        </label>
        <ZawaSelect
          id="filters-drawer-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">{isFr ? 'Toutes' : 'All'}</option>
          <option value="sale">{isFr ? 'À vendre' : 'For sale'}</option>
          <option value="rent">{isFr ? 'À louer' : 'For rent'}</option>
        </ZawaSelect>
      </div>

      <div>
        <label
          htmlFor="filters-drawer-type"
          className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1"
        >
          {isFr ? 'Type de bien' : 'Property type'}
        </label>
        <ZawaSelect id="filters-drawer-type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">{isFr ? 'Tous les types' : 'All types'}</option>
          <option value="house">{isFr ? 'Maison' : 'House'}</option>
          <option value="apartment">{isFr ? 'Appartement' : 'Apartment'}</option>
          <option value="townhouse">{isFr ? 'Maison de ville' : 'Townhouse'}</option>
          <option value="semi_detached">{isFr ? 'Jumelée' : 'Semi detached'}</option>
          <option value="studio">Studio</option>
          <option value="office">{isFr ? 'Bureau' : 'Office'}</option>
          <option value="retail">{isFr ? 'Commerce' : 'Retail'}</option>
          <option value="commercial">{isFr ? 'Local commercial' : 'Commercial store'}</option>
          <option value="industrial">{isFr ? 'Industriel' : 'Industrial'}</option>
          <option value="land">{isFr ? 'Terrain' : 'Land'}</option>
        </ZawaSelect>
      </div>

      <div>
        <label
          htmlFor="filters-drawer-district"
          className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1"
        >
          District
        </label>
        <ZawaSelect
          id="filters-drawer-district"
          value={district}
          onChange={(e) => {
            setDistrict(e.target.value)
            setSector('all')
          }}
        >
          <option value="all">{isFr ? 'Tous les districts' : 'All districts'}</option>
          {districts.map((d) => (
            <option key={String(d.id)} value={d.slug}>
              {d.name}
            </option>
          ))}
        </ZawaSelect>
      </div>

      {sectors.length > 0 && (
        <div>
          <label
            htmlFor="filters-drawer-sector"
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1"
          >
            {isFr ? 'Secteur' : 'Sector'}
          </label>
          <ZawaSelect
            id="filters-drawer-sector"
            value={sector}
            onChange={(e) => setSector(e.target.value)}
          >
            <option value="all">{isFr ? 'Tous les secteurs' : 'All sectors'}</option>
            {sectors.map((s) => (
              <option key={String(s.id)} value={s.slug}>
                {s.name}
              </option>
            ))}
          </ZawaSelect>
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="filters-drawer-max-price"
            className="text-xs font-semibold uppercase tracking-wider text-muted"
          >
            {isFr ? 'Budget max' : 'Max price'}
          </label>
          <div className="inline-flex rounded-[6px] border border-border overflow-hidden text-xs">
            {(['RWF', 'USD'] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setPriceCurrency(curr)}
                className={`px-2.5 py-1 font-medium cursor-pointer ${
                  priceCurrency === curr ? 'bg-primary text-white' : 'bg-surface text-muted'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>
        </div>
        <ZawaInput
          id="filters-drawer-max-price"
          type="number"
          min={0}
          placeholder={priceCurrency === 'USD' ? '100000' : '150000000'}
          value={maxPriceInput}
          onChange={(e) => setMaxPriceInput(e.target.value)}
          aria-label={isFr ? 'Prix maximum' : 'Maximum price'}
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
          {isFr ? 'Statut' : 'Status'}
        </legend>
        {DEFAULT_STATUSES.map((st) => (
          <label key={st} className="flex items-center gap-2.5 text-sm text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={statuses.includes(st)}
              onChange={() => toggleStatus(st)}
              className="w-4 h-4 accent-primary rounded"
            />
            <span>{statusLabels[st]}</span>
          </label>
        ))}
      </fieldset>

      <div>
        <label
          htmlFor="filters-drawer-sort"
          className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1"
        >
          {isFr ? 'Trier par' : 'Sort by'}
        </label>
        <ZawaSelect id="filters-drawer-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">{isFr ? 'En vedette' : 'Featured first'}</option>
          <option value="newest">{isFr ? 'Plus récents' : 'Newest'}</option>
          <option value="price_asc">{isFr ? 'Prix croissant' : 'Price low to high'}</option>
          <option value="price_desc">{isFr ? 'Prix décroissant' : 'Price high to low'}</option>
        </ZawaSelect>
      </div>

      <div className="pt-2 flex flex-col gap-2">
        <ZawaButton
          onClick={() => {
            pushFiltersToUrl({ page: 1 })
            setMobileFiltersOpen(false)
          }}
          className="w-full"
        >
          {isFr ? 'Appliquer les filtres' : 'Apply filters'}
        </ZawaButton>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 text-xs font-medium text-muted hover:text-primary cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{isFr ? 'Réinitialiser' : 'Reset filters'}</span>
          </button>
        )}
      </div>
    </div>
  )

  const countText = isFr
    ? `${initialTotalDocs} bien${initialTotalDocs === 1 ? '' : 's'}`
    : `${initialTotalDocs} ${initialTotalDocs === 1 ? 'property' : 'properties'}`

  return (
    <div className="space-y-6">
      {/* Horizontal filter bar on desktop */}
      <div className="hidden lg:block bg-surface border border-border rounded-[12px] p-4 space-y-3">
        <div className="grid grid-cols-12 gap-3 items-end">
          <div className="col-span-2">
            <label
              htmlFor="filters-bar-category"
              className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1"
            >
              {isFr ? 'Catégorie' : 'Category'}
            </label>
            <ZawaSelect
              id="filters-bar-category"
              value={category}
              onChange={(e) => {
                const val = e.target.value
                setCategory(val)
                pushFiltersToUrl({ category: val, page: 1 })
              }}
            >
              <option value="all">{isFr ? 'Toutes' : 'All'}</option>
              <option value="sale">{isFr ? 'À vendre' : 'For sale'}</option>
              <option value="rent">{isFr ? 'À louer' : 'For rent'}</option>
            </ZawaSelect>
          </div>

          <div className="col-span-2">
            <label
              htmlFor="filters-bar-type"
              className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1"
            >
              {isFr ? 'Type' : 'Type'}
            </label>
            <ZawaSelect
              id="filters-bar-type"
              value={type}
              onChange={(e) => {
                const val = e.target.value
                setType(val)
                pushFiltersToUrl({ type: val, page: 1 })
              }}
            >
              <option value="all">{isFr ? 'Tous les types' : 'All types'}</option>
              <option value="house">{isFr ? 'Maison' : 'House'}</option>
              <option value="apartment">{isFr ? 'Appartement' : 'Apartment'}</option>
              <option value="townhouse">{isFr ? 'Maison de ville' : 'Townhouse'}</option>
              <option value="semi_detached">{isFr ? 'Jumelée' : 'Semi detached'}</option>
              <option value="studio">Studio</option>
              <option value="office">{isFr ? 'Bureau' : 'Office'}</option>
              <option value="retail">{isFr ? 'Commerce' : 'Retail'}</option>
              <option value="commercial">{isFr ? 'Local commercial' : 'Commercial store'}</option>
              <option value="industrial">{isFr ? 'Industriel' : 'Industrial'}</option>
              <option value="land">{isFr ? 'Terrain' : 'Land'}</option>
            </ZawaSelect>
          </div>

          <div className="col-span-2">
            <label
              htmlFor="filters-bar-district"
              className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1"
            >
              District
            </label>
            <ZawaSelect
              id="filters-bar-district"
              value={district}
              onChange={(e) => {
                const val = e.target.value
                setDistrict(val)
                setSector('all')
                pushFiltersToUrl({ district: val, sector: 'all', page: 1 })
              }}
            >
              <option value="all">{isFr ? 'Tous' : 'All districts'}</option>
              {districts.map((d) => (
                <option key={String(d.id)} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </ZawaSelect>
          </div>

          <div className="col-span-3">
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="filters-bar-max-price"
                className="text-[11px] font-semibold uppercase tracking-wider text-muted"
              >
                {isFr ? 'Budget max' : 'Max price'}
              </label>
              <div className="inline-flex rounded-[4px] border border-border overflow-hidden text-[11px]">
                {(['RWF', 'USD'] as const).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setPriceCurrency(curr)}
                    className={`px-2 py-0.5 font-medium cursor-pointer ${
                      priceCurrency === curr ? 'bg-primary text-white' : 'bg-surface text-muted'
                    }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-1.5">
              <ZawaInput
                id="filters-bar-max-price"
                type="number"
                min={0}
                placeholder={priceCurrency === 'USD' ? '100000' : '250000000'}
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    pushFiltersToUrl({ page: 1 })
                  }
                }}
                aria-label={isFr ? 'Prix maximum' : 'Maximum price'}
              />
              <ZawaButton
                variant="secondary"
                size="sm"
                className="min-h-[44px] px-3"
                onClick={() => pushFiltersToUrl({ page: 1 })}
              >
                {isFr ? 'OK' : 'Apply'}
              </ZawaButton>
            </div>
          </div>

          <div className="col-span-3">
            <label
              htmlFor="filters-bar-sort"
              className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1"
            >
              {isFr ? 'Trier' : 'Sort'}
            </label>
            <ZawaSelect
              id="filters-bar-sort"
              value={sort}
              onChange={(e) => {
                const val = e.target.value
                setSort(val)
                pushFiltersToUrl({ sort: val, page: 1 })
              }}
            >
              <option value="featured">{isFr ? 'En vedette' : 'Featured first'}</option>
              <option value="newest">{isFr ? 'Plus récents' : 'Newest'}</option>
              <option value="price_asc">{isFr ? 'Prix croissant' : 'Price low to high'}</option>
              <option value="price_desc">{isFr ? 'Prix décroissant' : 'Price high to low'}</option>
            </ZawaSelect>
          </div>
        </div>

        <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            {sectors.length > 0 && (
              <div className="flex items-center gap-2">
                <label htmlFor="filters-bar-sector" className="text-xs font-medium text-muted">
                  {isFr ? 'Secteur' : 'Sector'}
                </label>
                <ZawaSelect
                  id="filters-bar-sector"
                  value={sector}
                  onChange={(e) => {
                    const val = e.target.value
                    setSector(val)
                    pushFiltersToUrl({ sector: val, page: 1 })
                  }}
                  className="min-h-[36px] py-1 text-xs w-44"
                >
                  <option value="all">{isFr ? 'Tous les secteurs' : 'All sectors'}</option>
                  {sectors.map((s) => (
                    <option key={String(s.id)} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
                </ZawaSelect>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold uppercase tracking-wider text-muted">
                {isFr ? 'Statut :' : 'Status:'}
              </span>
              {DEFAULT_STATUSES.map((st) => (
                <label key={st} className="inline-flex items-center gap-1.5 text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={statuses.includes(st)}
                    onChange={() => toggleStatus(st)}
                    className="w-4 h-4 accent-primary rounded"
                  />
                  <span>{statusLabels[st]}</span>
                </label>
              ))}
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-primary cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{isFr ? 'Réinitialiser' : 'Reset'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Results count, Mobile Filters trigger & Grid/Map toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface border border-border rounded-[12px] px-4 py-3">
        <div className="text-sm font-medium text-ink">{countText}</div>

        <div className="flex items-center gap-2">
          <ZawaButton
            variant="outline"
            size="sm"
            className="lg:hidden min-h-[40px]"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{isFr ? 'Filtres' : 'Filters'}</span>
          </ZawaButton>

          <div className="inline-flex rounded-[8px] border border-border p-1 bg-canvas">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`min-h-[34px] px-3 rounded-[6px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors duration-150 ${
                viewMode === 'grid' ? 'bg-primary text-white' : 'text-ink'
              }`}
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{isFr ? 'Grille' : 'Grid'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
              className={`min-h-[34px] px-3 rounded-[6px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors duration-150 ${
                viewMode === 'map' ? 'bg-primary text-white' : 'text-ink'
              }`}
            >
              <MapIcon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{isFr ? 'Carte' : 'Map'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results grid or map or honest empty state */}
      {initialItems.length === 0 ? (
        <EmptyState
          title={
            isFr
              ? 'Aucun bien ne correspond à ces filtres'
              : 'No properties match these filters'
          }
          description={
            isFr
              ? 'Essayez un autre district ou une plage de prix plus large.'
              : 'Try a wider budget range or another district.'
          }
          actionLabel={isFr ? 'Réinitialiser les filtres' : 'Reset filters'}
          onAction={resetFilters}
        />
      ) : viewMode === 'map' ? (
        <MapView pins={initialMapPins} locale={locale} heightClass="h-[520px]" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {initialItems.map((prop) => (
              <PropertyCard
                key={String(prop.id)}
                property={prop}
                locale={locale}
                rwfPerUsd={rwfPerUsd}
              />
            ))}
          </div>

          {initialTotalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <ZawaButton
                variant="outline"
                size="sm"
                disabled={initialPage <= 1}
                onClick={() => pushFiltersToUrl({ page: initialPage - 1 })}
              >
                {isFr ? 'Précédent' : 'Previous'}
              </ZawaButton>
              <span className="text-sm text-muted px-3 tabular-nums">
                {isFr
                  ? `Page ${initialPage} sur ${initialTotalPages}`
                  : `Page ${initialPage} of ${initialTotalPages}`}
              </span>
              <ZawaButton
                variant="outline"
                size="sm"
                disabled={initialPage >= initialTotalPages}
                onClick={() => pushFiltersToUrl({ page: initialPage + 1 })}
              >
                {isFr ? 'Suivant' : 'Next'}
              </ZawaButton>
            </div>
          )}
        </>
      )}

      {/* Mobile Bottom Sheet Filter Drawer (250ms) */}
      <ZawaModal
        open={mobileFiltersOpen}
        onOpenChange={setMobileFiltersOpen}
        title={isFr ? 'Filtrer les biens' : 'Filter properties'}
        drawer
      >
        {renderDrawerForm()}
      </ZawaModal>
    </div>
  )
}
