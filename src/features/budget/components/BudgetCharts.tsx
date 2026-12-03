import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatMoney, formatPrice, truncateLabel } from '@/lib/format'

export interface BudgetChartItem {
  gameID: string
  title: string
  price: number
}

interface BudgetChartsProps {
  items: BudgetChartItem[]
  budget: number
  totalCost: number
}

/** Per-game allocation bars with the budget drawn as a reference line. */
function AllocationChart({ items, budget }: { items: BudgetChartItem[]; budget: number }) {
  const data = useMemo(
    () =>
      [...items]
        .sort((a, b) => b.price - a.price)
        .map((i) => ({ name: truncateLabel(i.title), price: i.price })),
    [items],
  )

  return (
    <div
      role="img"
      aria-label="Bar chart of selected game prices against the budget"
      className="rounded-md border border-border bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-base font-semibold text-foreground">Allocation</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          vs budget
        </span>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 16, bottom: 4, left: 0 }}
          >
            <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="price"
              tick={{
                fill: 'var(--muted-foreground)',
                fontSize: 11,
                fontFamily: 'var(--font-mono)',
              }}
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
              cursor={{ fill: 'rgba(244,239,230,0.05)' }}
              formatter={(value) => [formatPrice(Number(value)), 'Price']}
              contentStyle={{
                background: 'var(--popover)',
                border: '1px solid var(--border)',
                borderRadius: 3,
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
              }}
              itemStyle={{ color: 'var(--foreground)' }}
              labelStyle={{ color: 'var(--muted-foreground)' }}
            />
            {budget > 0 ? (
              <ReferenceLine
                x={budget}
                stroke="var(--chart-2)"
                strokeDasharray="4 4"
                label={{
                  value: `Budget ${formatMoney(budget)}`,
                  fill: 'var(--chart-2)',
                  fontSize: 10,
                  position: 'insideTopRight',
                }}
              />
            ) : null}
            <Bar dataKey="price" radius={[0, 2, 2, 0]} barSize={18}>
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.price <= budget ? 'var(--chart-1)' : 'var(--chart-3)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

/** Spent vs remaining vs over-budget donut. */
function BudgetDonut({ budget, totalCost }: { budget: number; totalCost: number }) {
  const spent = Math.min(totalCost, budget)
  const over = Math.max(totalCost - budget, 0)
  const remaining = Math.max(budget - totalCost, 0)

  const data = useMemo(() => {
    const segments: { name: string; value: number; fill: string }[] = []
    if (spent > 0) segments.push({ name: 'Spent', value: spent, fill: 'var(--chart-1)' })
    if (over > 0) segments.push({ name: 'Over budget', value: over, fill: 'var(--chart-3)' })
    if (remaining > 0) segments.push({ name: 'Remaining', value: remaining, fill: 'var(--muted)' })
    return segments
  }, [spent, over, remaining])

  const centerLabel = over > 0 ? `${formatMoney(over)} over` : formatMoney(remaining)

  return (
    <div
      role="img"
      aria-label="Donut chart of budget spent versus remaining"
      className="rounded-md border border-border bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-base font-semibold text-foreground">Budget spent</h3>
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
              formatter={(value) => [formatMoney(Number(value)), undefined]}
              contentStyle={{
                background: 'var(--popover)',
                border: '1px solid var(--border)',
                borderRadius: 3,
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
              }}
              itemStyle={{ color: 'var(--foreground)' }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
              {over > 0 ? 'Over' : 'Remaining'}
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

/** Budget visualizations: allocation bars + spent/remaining donut. */
export function BudgetCharts({ items, budget, totalCost }: BudgetChartsProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <AllocationChart items={items} budget={budget} />
      </div>
      <div>
        <BudgetDonut budget={budget} totalCost={totalCost} />
      </div>
    </div>
  )
}
