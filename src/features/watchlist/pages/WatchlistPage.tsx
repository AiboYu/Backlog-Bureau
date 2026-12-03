import { useMemo } from 'react'
import { Eye, Search } from 'lucide-react'
import { Link } from 'react-router'
import { SectionHeading } from '@/components/bureau/SectionHeading'
import { useGames } from '@/hooks/queries'
import { formatMoney } from '@/lib/format'
import { useWatchlist } from '../context'
import { WatchlistRow } from '../components/WatchlistRow'

/** Polished empty state when no cases are under surveillance. */
function EmptySurveillance() {
  return (
    <div className="mt-10 flex flex-col items-center rounded-md border border-border bg-card p-12 text-center">
      <div className="grid h-14 w-14 place-items-center border border-primary/30 bg-primary/5">
        <Eye className="h-6 w-6 text-primary" aria-hidden />
      </div>
      <h2 className="mt-5 font-display text-xl font-semibold text-foreground">
        No cases under surveillance
      </h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        File a game to track its price, set a target, and the bureau will flag it when the
        discount arrives.
      </p>
      <Link
        to="/discover"
        className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-[3px] bg-primary px-5 font-mono text-xs font-semibold uppercase tracking-[0.15em] text-primary-foreground shadow-[0_0_24px_-8px_var(--primary)] transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Search className="h-4 w-4" aria-hidden />
        Open a case
      </Link>
    </div>
  )
}

export function WatchlistPage() {
  const { items, remove, setTargetPrice } = useWatchlist()
  const ids = useMemo(() => items.map((i) => i.gameID), [items])
  const queries = useGames(ids)

  const summary = useMemo(() => {
    let tracked = 0
    let targetMet = 0
    let spend = 0
    items.forEach((item, i) => {
      const detail = queries[i]?.data
      if (!detail) return
      const prices = detail.deals.map((d) => d.price)
      if (prices.length === 0) return
      tracked += 1
      const best = Math.min(...prices)
      spend += best
      if (item.targetPrice !== undefined && best <= item.targetPrice) targetMet += 1
    })
    return { tracked, targetMet, spend }
  }, [items, queries])

  if (items.length === 0) {
    return (
      <div>
        <SectionHeading
          eyebrow="Ongoing Surveillance"
          title="Surveillance List"
          description="Cases you are tracking, with live prices and target-price status."
        />
        <EmptySurveillance />
      </div>
    )
  }

  return (
    <div>
      <SectionHeading
        eyebrow="Ongoing Surveillance"
        title="Surveillance List"
        description="Cases you are tracking, with live prices and target-price status."
      />

      <dl className="mt-6 grid grid-cols-3 gap-4">
        <div className="rounded-md border border-border bg-card px-4 py-3">
          <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            Cases tracked
          </dt>
          <dd className="mt-1.5 font-display text-xl font-semibold text-foreground">
            {items.length}
          </dd>
        </div>
        <div className="rounded-md border border-border bg-card px-4 py-3">
          <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            Targets met
          </dt>
          <dd className="mt-1.5 font-display text-xl font-semibold text-primary">
            {summary.targetMet}
            <span className="text-muted-foreground"> / {summary.tracked}</span>
          </dd>
        </div>
        <div className="rounded-md border border-border bg-card px-4 py-3">
          <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            Potential spend
          </dt>
          <dd className="mt-1.5 font-display text-xl font-semibold text-foreground">
            {formatMoney(summary.spend)}
          </dd>
        </div>
      </dl>

      <ul className="mt-6 space-y-4">
        {items.map((item, i) => {
          const query = queries[i]
          const status = query.isPending
            ? 'loading'
            : query.isError
              ? 'error'
              : 'success'
          return (
            <WatchlistRow
              key={item.gameID}
              item={item}
              detail={query.data}
              status={status}
              onRemove={() => remove(item.gameID)}
              onSetTarget={(price) => setTargetPrice(item.gameID, price)}
              index={i}
            />
          )
        })}
      </ul>
    </div>
  )
}
