import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatMoney, truncateLabel } from '@/lib/format'
import { dollarSavings, type IntelGame, type IntelReport } from '../lib/intel'

const tooltipProps = {
  cursor: { fill: 'rgba(244,239,230,0.05)' },
  contentStyle: {
    background: 'var(--popover)',
    border: '1px solid var(--border)',
    borderRadius: 3,
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
  },
  itemStyle: { color: 'var(--foreground)' },
  labelStyle: { color: 'var(--muted-foreground)' },
} as const

const axisTick = {
  fill: 'var(--muted-foreground)',
  fontSize: 11,
  fontFamily: 'var(--font-mono)',
} as const

/** Per-case dollar savings, ranked so the biggest wins stand out. */
function SavingsByCase({ games }: { games: IntelGame[] }) {
  const data = useMemo(
    () =>
      games
        .map((g) => ({ name: truncateLabel(g.title), savings: dollarSavings(g) }))
        .filter((d) => d.savings > 0)
        .sort((a, b) => b.savings - a.savings),
    [games],
  )

  return (
    <div
      role="img"
      aria-label="Bar chart of potential savings per tracked case"
      className="rounded-md border border-border bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-base font-semibold text-foreground">Savings by case</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          retail minus current
        </span>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 24, bottom: 4, left: 0 }}
          >
            <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="savings"
              tick={axisTick}
              tickFormatter={(value: number) => `$${value}`}
              axisLine={{ stroke: 'var(--border)' }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={160}
              tick={{ fill: 'var(--foreground)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              {...tooltipProps}
              formatter={(value) => [formatMoney(Number(value)), 'Saved']}
            />
            <Bar dataKey="savings" radius={[0, 2, 2, 0]} barSize={18} fill="var(--chart-2)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

const BUCKETS = [
  { label: '0–24%', min: 0, max: 25, fill: 'var(--chart-4)' },
  { label: '25–49%', min: 25, max: 50, fill: 'var(--chart-4)' },
  { label: '50–74%', min: 50, max: 75, fill: 'var(--chart-2)' },
  { label: '75%+', min: 75, max: Number.POSITIVE_INFINITY, fill: 'var(--chart-3)' },
]

/** Distribution of tracked games across discount tiers. */
function DiscountSpread({ games }: { games: IntelGame[] }) {
  const data = useMemo(
    () =>
      BUCKETS.map((bucket) => ({
        label: bucket.label,
        count: games.filter(
          (g) => (g.savingsPercent ?? 0) >= bucket.min && (g.savingsPercent ?? 0) < bucket.max,
        ).length,
        fill: bucket.fill,
      })),
    [games],
  )

  return (
    <div
      role="img"
      aria-label="Histogram of tracked cases by discount tier"
      className="rounded-md border border-border bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-base font-semibold text-foreground">Discount spread</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {games.length} priced
        </span>
      </div>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: -24 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={axisTick}
              axisLine={{ stroke: 'var(--border)' }}
              tickLine={false}
            />
            <YAxis allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipProps} formatter={(value) => [Number(value), 'Cases']} />
            <Bar dataKey="count" radius={[2, 2, 0, 0]} barSize={36}>
              {data.map((entry) => (
                <Cell key={entry.label} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

/** Tracked portfolio value against the field budget. */
function BudgetDonut({ currentValue, budget }: { currentValue: number; budget: number }) {
  const spent = Math.min(currentValue, budget)
  const over = Math.max(currentValue - budget, 0)
  const remaining = Math.max(budget - currentValue, 0)

  const data = useMemo(() => {
    const segments: { name: string; value: number; fill: string }[] = []
    if (spent > 0) segments.push({ name: 'Tracked', value: spent, fill: 'var(--chart-1)' })
    if (over > 0) segments.push({ name: 'Over', value: over, fill: 'var(--chart-3)' })
    if (remaining > 0) segments.push({ name: 'Headroom', value: remaining, fill: 'var(--muted)' })
    return segments
  }, [spent, over, remaining])

  const centerLabel = over > 0 ? `${formatMoney(over)} over` : formatMoney(remaining)

  return (
    <div
      role="img"
      aria-label="Donut chart of tracked value against the field budget"
      className="rounded-md border border-border bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-base font-semibold text-foreground">Budget exposure</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          of {formatMoney(budget)}
        </span>
      </div>
      <div className="relative mx-auto h-52 w-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={82}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip
              {...tooltipProps}
              formatter={(value) => [formatMoney(Number(value)), undefined]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
              {over > 0 ? 'Over' : 'Headroom'}
            </div>
            <div
              className={`font-display text-lg font-semibold ${over > 0 ? 'text-destructive' : 'text-foreground'}`}
            >
              {centerLabel}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex justify-center gap-4">
        {data.map((entry) => (
          <div key={entry.name} className="flex items-center gap-1.5">
            <span aria-hidden className="h-2 w-2" style={{ backgroundColor: entry.fill }} />
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              {entry.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Intel visualizations, laid out responsively. */
export function IntelCharts({ report, budget }: { report: IntelReport; budget: number }) {
  return (
    <div className="space-y-6">
      {report.potentialSavings > 0 ? <SavingsByCase games={report.priced} /> : null}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DiscountSpread games={report.priced} />
        </div>
        <div>
          {budget > 0 ? (
            <BudgetDonut currentValue={report.currentValue} budget={budget} />
          ) : (
            <div className="flex h-full min-h-48 flex-col items-center justify-center rounded-md border border-border bg-card p-5 text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                No field budget set
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Set a ceiling on the Field Budget desk to chart your exposure.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
