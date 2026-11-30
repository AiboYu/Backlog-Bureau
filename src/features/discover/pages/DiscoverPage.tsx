import { useMemo, useState } from 'react'
import { SectionHeading } from '@/components/bureau/SectionHeading'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useDeals, useGameSearch, useStores } from '@/hooks/queries'
import { dedupeDealsByGame } from '@/lib/deals'
import { DiscoverFilters, type DiscoverState } from '../components/DiscoverFilters'
import { DiscoverResults, type DiscoverCard } from '../components/DiscoverResults'

const DEFAULT_STATE: DiscoverState = {
  query: '',
  maxPrice: '',
  onSaleOnly: false,
  storeId: '',
  minMetacritic: '',
  sortBy: 'Deal Rating',
  sortDesc: true,
}

export function DiscoverPage() {
  const [state, setState] = useState<DiscoverState>(DEFAULT_STATE)
  const debouncedQuery = useDebouncedValue(state.query, 350).trim()
  const searchMode = debouncedQuery.length > 0

  const storesQuery = useStores()
  const searchQuery = useGameSearch(debouncedQuery)
  const dealsQuery = useDeals(
    {
      upperPrice: state.maxPrice ? Number(state.maxPrice) : undefined,
      onSale: state.onSaleOnly || undefined,
      storeID: state.storeId || undefined,
      metacritic: state.minMetacritic ? Number(state.minMetacritic) : undefined,
      sortBy: state.sortBy,
      desc: state.sortDesc,
      pageSize: 60,
    },
    { enabled: !searchMode },
  )

  const activeQuery = searchMode ? searchQuery : dealsQuery

  const cards = useMemo<DiscoverCard[]>(() => {
    if (searchMode) {
      return (searchQuery.data ?? []).map((r) => ({
        gameID: r.gameID,
        title: r.title,
        thumb: r.thumb,
        price: r.cheapest,
      }))
    }
    return dedupeDealsByGame(dealsQuery.data ?? []).map((d) => ({
      gameID: d.gameID,
      title: d.title,
      thumb: d.thumb,
      price: d.salePrice,
      savingsPercent: d.savingsPercent,
      metacriticScore: d.metacriticScore,
      isOnSale: d.isOnSale,
    }))
  }, [searchMode, searchQuery.data, dealsQuery.data])

  const status = activeQuery.isPending
    ? 'loading'
    : activeQuery.isError
      ? 'error'
      : 'success'

  return (
    <div>
      <SectionHeading
        eyebrow="Case Intake"
        title="Open a Case"
        description="Search the catalog by title, or browse live deals and narrow them with bureau filters."
      />
      <DiscoverFilters
        value={state}
        onChange={(patch) => setState((s) => ({ ...s, ...patch }))}
        stores={storesQuery.data ?? []}
        browseMode={!searchMode}
      />
      <DiscoverResults
        status={status}
        cards={cards}
        mode={searchMode ? 'search' : 'browse'}
        onRetry={() => activeQuery.refetch()}
      />
    </div>
  )
}
