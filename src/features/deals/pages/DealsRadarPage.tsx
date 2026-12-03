import { useMemo, useState, type ReactNode } from 'react'
import { ArrowDownNarrowWide, ArrowUpNarrowWide, Radar, WifiOff } from 'lucide-react'
import { BureauButton } from '@/components/bureau/BureauButton'
import { SectionHeading } from '@/components/bureau/SectionHeading'
import { Select } from '@/components/ui/select'
import { useDeals, useStores } from '@/hooks/queries'
import type { DealSort } from '@/services/api/cheapshark'
import { formatSavings } from '@/lib/format'
import { cn } from '@/lib/utils'
import { DealCard } from '../components/DealCard'
import { SavingsHistogram } from '../components/SavingsHistogram'

interface RadarState {
  maxPrice: string
  storeId: string
  minMetacritic: string
  onSaleOnly: boolean
  sortBy: DealSort
  sortDesc: boolean
}

const DEFAULT_STATE: RadarState = {
  maxPrice: '',
  storeId: '',
  minMetacritic: '',
  onSaleOnly: false,
  sortBy: 'Savings',
  sortDesc: true,
}

const SORT_OPTIONS: DealSort[] = [
  'Savings',
  'Deal Rating',
  'Price',
  'Metacritic',
  'Reviews',
  'Title',
  'Release Date',
  'Recent',
]

const PRICE_OPTIONS = [
  { value: '', label: 'Any price' },
  { value: '5', label: '≤ $5' },
  { value: '10', label: '≤ $10' },
  { value: '20', label: '≤ $20' },
  { value: '30', label: '≤ $30' },
  { value: '50', label: '≤ $50' },
]

const METACRITIC_OPTIONS = [
  { value: '', label: 'Any score' },
  { value: '70', label: '70+' },
  { value: '75', label: '75+' },
  { value: '80', label: '80+' },
  { value: '85', label: '85+' },
  { value: '90', label: '90+' },
]

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
    >
      {children}
    </label>
  )
}

export function DealsRadarPage() {
  const [state, setState] = useState<RadarState>(DEFAULT_STATE)
  const storesQuery = useStores()
  const dealsQuery = useDeals({
    upperPrice: state.maxPrice ? Number(state.maxPrice) : undefined,
    onSale: state.onSaleOnly || undefined,
    storeID: state.storeId || undefined,
    metacritic: state.minMetacritic ? Number(state.minMetacritic) : undefined,
    sortBy: state.sortBy,
    desc: state.sortDesc,
    pageSize: 60,
  })

  const deals = useMemo(() => dealsQuery.data ?? [], [dealsQuery.data])

  const storeMap = useMemo(
    () => new Map((storesQuery.data ?? []).map((s) => [s.storeID, s.storeName])),
    [storesQuery.data],
  )
  const activeStores = useMemo(
    () =>
      (storesQuery.data ?? [])
        .filter((s) => s.isActive)
        .sort((a, b) => a.storeName.localeCompare(b.storeName)),
    [storesQuery.data],
  )

  const stats = useMemo(() => {
    if (deals.length === 0) return null
    const avgSavings = deals.reduce((sum, d) => sum + d.savingsPercent, 0) / deals.length
    const deepest = Math.max(...deals.map((d) => d.savingsPercent))
    const topRating = Math.max(...deals.map((d) => d.dealRating))
    return { count: deals.length, avgSavings, deepest, topRating }
  }, [deals])

  return (
    <div>
      <SectionHeading
        eyebrow="Live Surveillance"
        title="Deals Radar"
        description="Active discounts across every storefront, sorted and filtered for the bureau's most attractive cuts."
      />

      {/* Filters */}
      <div className="mt-8 rounded-md border border-border bg-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <FieldLabel htmlFor="radar-max-price">Max price</FieldLabel>
            <Select
              id="radar-max-price"
              value={state.maxPrice}
              onChange={(e) => setState((s) => ({ ...s, maxPrice: e.target.value }))}
            >
              {PRICE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="radar-store">Storefront</FieldLabel>
            <Select
              id="radar-store"
              value={state.storeId}
              onChange={(e) => setState((s) => ({ ...s, storeId: e.target.value }))}
            >
              <option value="">All storefronts</option>
              {activeStores.map((s) => (
                <option key={s.storeID} value={s.storeID}>
                  {s.storeName}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="radar-metacritic">Min. Metacritic</FieldLabel>
            <Select
              id="radar-metacritic"
              value={state.minMetacritic}
              onChange={(e) => setState((s) => ({ ...s, minMetacritic: e.target.value }))}
            >
              {METACRITIC_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="radar-sort">Sort by</FieldLabel>
            <Select
              id="radar-sort"
              value={state.sortBy}
              onChange={(e) => setState((s) => ({ ...s, sortBy: e.target.value as DealSort }))}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={state.onSaleOnly}
              onChange={(e) => setState((s) => ({ ...s, onSaleOnly: e.target.checked }))}
              className="h-4 w-4 rounded-[3px] border-input bg-input/30 accent-primary"
            />
            On sale only
          </label>

          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, sortDesc: !s.sortDesc }))}
            aria-pressed={state.sortDesc}
            className={cn(
              'inline-flex items-center gap-2 rounded-[3px] border border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              state.sortDesc
                ? 'border-primary/40 text-primary'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {state.sortDesc ? (
              <ArrowDownNarrowWide className="h-4 w-4" aria-hidden />
            ) : (
              <ArrowUpNarrowWide className="h-4 w-4" aria-hidden />
            )}
            {state.sortDesc ? 'Descending' : 'Ascending'}
          </button>
        </div>
      </div>

      {dealsQuery.isPending ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading deals">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-md border border-border bg-card p-4">
              <div className="aspect-[16/9] rounded-[2px] bg-muted" />
              <div className="mt-4 space-y-2">
                <div className="redacted h-3 w-2/3" />
                <div className="redacted h-3 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : dealsQuery.isError ? (
        <div className="mt-10 flex flex-col items-center rounded-md border border-destructive/30 bg-card p-10 text-center">
          <WifiOff className="h-8 w-8 text-destructive" aria-hidden />
          <h3 className="mt-4 font-display text-lg font-semibold text-foreground">Signal lost</h3>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            The radar could not reach the CheapShark feed. Verify your connection and retry.
          </p>
          <BureauButton className="mt-6" onClick={() => dealsQuery.refetch()}>
            Retry
          </BureauButton>
        </div>
      ) : (
        <>
          {stats ? (
            <>
              <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-md border border-border bg-card px-4 py-3">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                    Deals tracked
                  </dt>
                  <dd className="mt-1.5 font-display text-xl font-semibold text-foreground">
                    {stats.count}
                  </dd>
                </div>
                <div className="rounded-md border border-border bg-card px-4 py-3">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                    Avg. savings
                  </dt>
                  <dd className="mt-1.5 font-display text-xl font-semibold text-secondary">
                    {formatSavings(stats.avgSavings)}
                  </dd>
                </div>
                <div className="rounded-md border border-border bg-card px-4 py-3">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                    Deepest cut
                  </dt>
                  <dd className="mt-1.5 font-display text-xl font-semibold text-secondary">
                    {formatSavings(stats.deepest)}
                  </dd>
                </div>
                <div className="rounded-md border border-border bg-card px-4 py-3">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                    Top deal rating
                  </dt>
                  <dd className="mt-1.5 font-display text-xl font-semibold text-foreground">
                    {stats.topRating.toFixed(1)}
                  </dd>
                </div>
              </dl>

              <div className="mt-6">
                <SavingsHistogram deals={deals} />
              </div>
            </>
          ) : null}

          {deals.length === 0 ? (
            <div className="mt-10 flex flex-col items-center rounded-md border border-border bg-card p-10 text-center">
              <Radar className="h-8 w-8 text-muted-foreground" aria-hidden />
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                No deals on the radar
              </h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                No active discounts match the current filters. Loosen a filter to surface more.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {deals.map((deal, i) => (
                <DealCard
                  key={deal.dealID}
                  deal={deal}
                  storeName={storeMap.get(deal.storeID) ?? `Store ${deal.storeID}`}
                  index={i}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
