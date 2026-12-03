import { useMemo } from 'react'
import { ChartColumn, Search, WifiOff } from 'lucide-react'
import { Link } from 'react-router'
import { BureauButton } from '@/components/bureau/BureauButton'
import { FileNumber } from '@/components/bureau/FileNumber'
import { Redacted } from '@/components/bureau/Redacted'
import { SectionHeading } from '@/components/bureau/SectionHeading'
import { StampBadge } from '@/components/bureau/StampBadge'
import { useWatchlist } from '@/features/watchlist/context'
import { useGames } from '@/hooks/queries'
import { usePersistentState } from '@/hooks/usePersistentState'
import { formatMoney, formatPrice, formatSavings } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { BudgetState } from '@/types/domain'
import { IntelCharts } from '../components/IntelCharts'
import { buildInsights, computeIntelReport, type IntelGame } from '../lib/intel'

const BUDGET_KEY = 'backlog-bureau:budget'

function EmptyIntel() {
  return (
    <div className="mt-10 flex flex-col items-center rounded-md border border-border bg-card p-12 text-center">
      <div className="grid h-14 w-14 place-items-center border border-primary/30 bg-primary/5">
        <ChartColumn className="h-6 w-6 text-primary" aria-hidden />
      </div>
      <h2 className="mt-5 font-display text-xl font-semibold text-foreground">
        No intelligence to analyze
      </h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        File a case under surveillance and the bureau will aggregate your prices, discounts, and
        targets into a live report.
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

function IntelSkeleton() {
  return (
    <div className="mt-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-md border border-border bg-card p-4">
            <Redacted lines={1} />
            <Redacted lines={1} className="mt-3" />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-md border border-border bg-card p-5">
            <Redacted lines={6} />
          </div>
        </div>
        <Redacted lines={5} />
      </div>
    </div>
  )
}

interface StatProps {
  label: string
  value: string
  hint?: string
  tone?: 'default' | 'primary' | 'secondary' | 'destructive'
}

function Stat({ label, value, hint, tone = 'default' }: StatProps) {
  const toneClass = {
    default: 'text-foreground',
    primary: 'text-primary',
    secondary: 'text-secondary',
    destructive: 'text-destructive',
  }[tone]
  return (
    <div className="rounded-md border border-border bg-card px-4 py-3">
      <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </dt>
      <dd className={cn('mt-1.5 font-display text-xl font-semibold', toneClass)}>{value}</dd>
      {hint ? (
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground/70">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

/** Ranked list of the tracked cases with the deepest current discounts. */
function TopDiscounts({ games }: { games: IntelGame[] }) {
  const ranked = useMemo(
    () =>
      games
        .filter((g) => (g.savingsPercent ?? 0) > 0)
        .sort((a, b) => (b.savingsPercent ?? 0) - (a.savingsPercent ?? 0))
        .slice(0, 5),
    [games],
  )

  if (ranked.length === 0) {
    return (
      <p className="mt-6 rounded-md border border-border bg-card p-4 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        No discounted cases on file
      </p>
    )
  }

  return (
    <ol className="mt-6 space-y-3">
      {ranked.map((game, i) => {
        const deep = (game.savingsPercent ?? 0) >= 75
        return (
          <li
            key={game.gameID}
            className="flex items-center gap-4 rounded-md border border-border bg-card p-3 sm:p-4"
          >
            <span className="w-6 shrink-0 text-right font-mono text-sm text-muted-foreground/60">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-[3px] border border-border bg-muted">
              {game.thumb ? (
                <img
                  src={game.thumb}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <span className="absolute inset-0 grid place-items-center font-display text-lg font-bold text-foreground/10">
                  {game.title.charAt(0)}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <FileNumber id={game.gameID} />
              <Link
                to={`/game/${game.gameID}`}
                className="mt-0.5 block truncate font-display text-sm font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {game.title}
              </Link>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-0.5">
              <span className="font-mono text-sm font-semibold text-primary">
                {formatPrice(game.currentPrice ?? 0)}
              </span>
              <span className="font-mono text-xs font-semibold text-secondary">
                {formatSavings(game.savingsPercent ?? 0)}
              </span>
            </div>
            <StampBadge status={deep ? 'flag' : 'on-sale'} label={deep ? 'Deep cut' : 'On sale'} />
          </li>
        )
      })}
    </ol>
  )
}

export function IntelPage() {
  const { items } = useWatchlist()
  const [budgetState] = usePersistentState<BudgetState>(BUDGET_KEY, {
    budget: 0,
    selectedGameIds: [],
  })
  const ids = useMemo(() => items.map((i) => i.gameID), [items])
  const queries = useGames(ids)

  const details = useMemo(() => queries.map((q) => q.data), [queries])
  const report = useMemo(() => computeIntelReport(items, details), [items, details])
  const insights = useMemo(
    () => buildInsights(report, budgetState.budget),
    [report, budgetState.budget],
  )

  const allPending = items.length > 0 && queries.every((q) => q.isPending)
  const anyError = queries.some((q) => q.isError)

  if (items.length === 0) {
    return (
      <div>
        <SectionHeading
          eyebrow="Analysis Desk"
          title="Intelligence Report"
          description="Aggregate findings from your surveillance list, field budget, and live price data."
        />
        <EmptyIntel />
      </div>
    )
  }

  return (
    <div>
      <SectionHeading
        eyebrow="Analysis Desk"
        title="Intelligence Report"
        description="Aggregate findings from your surveillance list, field budget, and live price data."
      />

      {allPending ? (
        <IntelSkeleton />
      ) : (
        <>
          <div className="mt-6 flex items-center justify-between rounded-md border border-border bg-card px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              Report · {report.totalTracked} case{report.totalTracked === 1 ? '' : 's'} on file
            </p>
            <StampBadge status="verified" label="Analysis" />
          </div>

          {anyError ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/30 bg-card p-4">
              <div className="flex items-center gap-3">
                <WifiOff className="h-5 w-5 shrink-0 text-destructive" aria-hidden />
                <p className="text-sm text-muted-foreground">
                  Some case files could not be opened — figures below reflect the data on hand.
                </p>
              </div>
              <BureauButton
                variant="outline"
                size="sm"
                onClick={() => queries.forEach((q) => q.refetch())}
              >
                Retry
              </BureauButton>
            </div>
          ) : null}

          <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
            <Stat
              label="Under surveillance"
              value={String(report.totalTracked)}
              hint="cases filed"
            />
            <Stat
              label="Portfolio value"
              value={report.hasPricedData ? formatMoney(report.currentValue) : '—'}
              hint={report.hasPricedData ? `${report.priced.length} priced` : 'no live data'}
              tone="primary"
            />
            <Stat
              label="Potential savings"
              value={report.hasPricedData ? formatMoney(report.potentialSavings) : '—'}
              hint={
                report.hasPricedData && report.retailValue > 0
                  ? `${Math.round(report.potentialSavingsPercent)}% off retail`
                  : undefined
              }
              tone={report.potentialSavings > 0 ? 'secondary' : 'default'}
            />
            <Stat
              label="Targets met"
              value={report.targetsSet > 0 ? `${report.targetsMet}/${report.targetsSet}` : '—'}
              hint={report.targetsSet > 0 ? 'price targets' : 'no targets set'}
              tone={report.targetsMet > 0 ? 'primary' : 'default'}
            />
            <Stat
              label="Best discount"
              value={
                report.bestDiscount ? formatSavings(report.bestDiscount.savingsPercent ?? 0) : '—'
              }
              hint={report.bestDiscount ? report.bestDiscount.title : undefined}
              tone={report.bestDiscount ? 'secondary' : 'default'}
            />
            <Stat
              label="Avg. discount"
              value={report.averageSavingsPercent > 0 ? formatSavings(report.averageSavingsPercent) : '—'}
              hint="tracked only"
            />
          </dl>

          {report.hasPricedData ? (
            <div className="mt-6">
              <IntelCharts report={report} budget={budgetState.budget} />
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center rounded-md border border-border bg-card p-10 text-center">
              <WifiOff className="h-8 w-8 text-muted-foreground" aria-hidden />
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                No live price data
              </h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                The bureau could not resolve current prices for your tracked cases. Verify your
                connection and retry.
              </p>
              <BureauButton className="mt-6" onClick={() => queries.forEach((q) => q.refetch())}>
                Retry
              </BureauButton>
            </div>
          )}

          <section className="mt-10">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-xl font-semibold text-foreground">
                Analyst's notes
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                derived from live data
              </span>
            </div>
            <ul className="mt-5 space-y-3">
              {insights.map((insight, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-md border border-border bg-card p-4"
                >
                  <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-primary" />
                  <p className="text-sm text-foreground/90">{insight}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-xl font-semibold text-foreground">
                Deepest cuts on file
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                tracked cases
              </span>
            </div>
            <TopDiscounts games={report.priced} />
          </section>
        </>
      )}
    </div>
  )
}
