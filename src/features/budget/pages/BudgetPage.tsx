import { useMemo, useState } from 'react'
import { AlertTriangle, Search, Wallet } from 'lucide-react'
import { Link } from 'react-router'
import { SectionHeading } from '@/components/bureau/SectionHeading'
import { Input } from '@/components/ui/input'
import { useGames } from '@/hooks/queries'
import { usePersistentState } from '@/hooks/usePersistentState'
import { computeBudgetSummary } from '@/lib/budget'
import { formatMoney, formatPrice, formatSavings } from '@/lib/format'
import type { BudgetState } from '@/types/domain'
import { cn } from '@/lib/utils'
import { useWatchlist } from '@/features/watchlist/context'
import { BudgetCharts } from '../components/BudgetCharts'

const STORAGE_KEY = 'backlog-bureau:budget'

function EmptyBudget() {
  return (
    <div className="mt-10 flex flex-col items-center rounded-md border border-border bg-card p-12 text-center">
      <div className="grid h-14 w-14 place-items-center border border-primary/30 bg-primary/5">
        <Wallet className="h-6 w-6 text-primary" aria-hidden />
      </div>
      <h2 className="mt-5 font-display text-xl font-semibold text-foreground">
        Nothing to budget yet
      </h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Add a game to your surveillance list first, then return here to plan the purchase.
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

export function BudgetPage() {
  const { items } = useWatchlist()
  const [budgetState, setBudgetState] = usePersistentState<BudgetState>(STORAGE_KEY, {
    budget: 0,
    selectedGameIds: [],
  })
  const [budgetDraft, setBudgetDraft] = useState(
    budgetState.budget === 0 ? '' : String(budgetState.budget),
  )

  const ids = useMemo(() => items.map((i) => i.gameID), [items])
  const queries = useGames(ids)

  const lines = useMemo(
    () =>
      items.map((item, i) => {
        const detail = queries[i]?.data
        const prices = detail?.deals.map((d) => d.price) ?? []
        const best = prices.length > 0 ? Math.min(...prices) : undefined
        const bestDeal =
          best !== undefined ? detail?.deals.find((d) => d.price === best) : undefined
        const status = queries[i]?.isPending
          ? ('loading' as const)
          : queries[i]?.isError
            ? ('error' as const)
            : ('success' as const)
        return {
          item,
          price: best,
          retailPrice: bestDeal?.retailPrice ?? best ?? 0,
          savingsPercent: bestDeal?.savingsPercent ?? 0,
          status,
        }
      }),
    [items, queries],
  )

  const selected = lines.filter((l) => budgetState.selectedGameIds.includes(l.item.gameID))
  const pricedSelected = selected.filter((l) => l.price !== undefined)
  const summary = computeBudgetSummary(
    pricedSelected.map((l) => ({ price: l.price!, retailPrice: l.retailPrice })),
    budgetState.budget,
  )
  const chartItems = pricedSelected.map((l) => ({
    gameID: l.item.gameID,
    title: l.item.title,
    price: l.price!,
  }))

  const commitBudget = (raw: string) => {
    setBudgetDraft(raw)
    const n = Number(raw)
    setBudgetState((s) => ({ ...s, budget: Number.isFinite(n) && n > 0 ? n : 0 }))
  }

  const toggle = (gameID: string) => {
    setBudgetState((s) => ({
      ...s,
      selectedGameIds: s.selectedGameIds.includes(gameID)
        ? s.selectedGameIds.filter((id) => id !== gameID)
        : [...s.selectedGameIds, gameID],
    }))
  }

  if (items.length === 0) {
    return (
      <div>
        <SectionHeading
          eyebrow="Field Operations"
          title="Field Budget"
          description="Assign a spending ceiling and plan purchases from your surveillance list."
        />
        <EmptyBudget />
      </div>
    )
  }

  return (
    <div>
      <SectionHeading
        eyebrow="Field Operations"
        title="Field Budget"
        description="Assign a spending ceiling and plan purchases from your surveillance list."
      />

      <div className="mt-8 rounded-md border border-border bg-card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <label
              htmlFor="field-budget"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
            >
              Spending ceiling
            </label>
            <div className="relative inline-flex items-center">
              <span
                aria-hidden
                className="pointer-events-none absolute left-3 font-mono text-sm text-muted-foreground"
              >
                $
              </span>
              <Input
                id="field-budget"
                type="number"
                min="0"
                step="1"
                inputMode="decimal"
                value={budgetDraft}
                onChange={(e) => commitBudget(e.target.value)}
                placeholder="0"
                className="h-11 w-40 pl-7"
              />
            </div>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
            {selected.length} of {items.length} cases in the plan
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Selection list */}
        <div className="min-w-0 space-y-3 lg:col-span-2">
          {lines.map((line) => {
            const checked = budgetState.selectedGameIds.includes(line.item.gameID)
            return (
              <label
                key={line.item.gameID}
                className={cn(
                  'flex cursor-pointer items-center gap-4 rounded-md border bg-card p-4 transition-colors',
                  checked ? 'border-primary/40' : 'border-border hover:border-primary/30',
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(line.item.gameID)}
                  className="h-4 w-4 shrink-0 rounded-[3px] border-input bg-input/30 accent-primary"
                  aria-label={`Add ${line.item.title} to purchase plan`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-semibold text-foreground">
                    {line.item.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                    {line.status === 'loading' ? (
                      <span className="redacted inline-block h-3 w-16" aria-hidden />
                    ) : line.status === 'error' ? (
                      'Signal lost'
                    ) : line.price !== undefined ? (
                      formatPrice(line.price)
                    ) : (
                      'No current offers'
                    )}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-0.5">
                  {line.status === 'success' && line.price !== undefined ? (
                    <>
                      {line.retailPrice > line.price ? (
                        <span className="font-mono text-xs text-muted-foreground line-through">
                          {formatPrice(line.retailPrice)}
                        </span>
                      ) : null}
                      {line.savingsPercent > 0 ? (
                        <span className="font-mono text-xs font-semibold text-secondary">
                          {formatSavings(line.savingsPercent)}
                        </span>
                      ) : null}
                    </>
                  ) : null}
                </div>
              </label>
            )
          })}
        </div>

        {/* Summary */}
        <div className="min-w-0 space-y-4">
          <dl className="grid grid-cols-2 gap-4">
            <div className="rounded-md border border-border bg-card px-4 py-3">
              <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                Total cost
              </dt>
              <dd className="mt-1.5 font-display text-xl font-semibold text-foreground">
                {formatMoney(summary.totalCost)}
              </dd>
            </div>
            <div className="rounded-md border border-border bg-card px-4 py-3">
              <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                Remaining
              </dt>
              <dd
                className={cn(
                  'mt-1.5 font-display text-xl font-semibold',
                  summary.overBudget ? 'text-destructive' : 'text-primary',
                )}
              >
                {formatMoney(Math.max(summary.remaining, 0))}
              </dd>
            </div>
            <div className="col-span-2 rounded-md border border-border bg-card px-4 py-3">
              <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                Potential savings
              </dt>
              <dd className="mt-1.5 font-display text-xl font-semibold text-secondary">
                {formatMoney(summary.potentialSavings)}
              </dd>
            </div>
          </dl>

          {summary.overBudget ? (
            <div className="flex items-start gap-3 rounded-md border border-destructive/40 bg-destructive/10 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden />
              <div>
                <p className="font-display text-sm font-semibold text-destructive">Over budget</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  This plan exceeds the ceiling by {formatMoney(-summary.remaining)}. Drop a game or
                  raise the budget.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {chartItems.length > 0 ? (
        <div className="mt-6">
          <BudgetCharts
            items={chartItems}
            budget={budgetState.budget}
            totalCost={summary.totalCost}
          />
        </div>
      ) : (
        <p className="mt-6 rounded-md border border-border bg-card p-4 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          Select cases above to render the allocation and budget visualization
        </p>
      )}
    </div>
  )
}
