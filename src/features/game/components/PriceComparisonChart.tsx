import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatPrice } from '@/lib/format'
import type { GameDeal } from '@/types/cheapshark'

interface PriceComparisonChartProps {
  deals: GameDeal[]
  /** Resolve a storefront name from a storeID. */
  storeName: (storeID: string) => string
  /** Historical lowest price, drawn as a reference line. */
  cheapestEver: number
}

interface ChartDatum {
  storeName: string
  price: number
}

/** Horizontal bar chart of current prices per storefront. */
export function PriceComparisonChart({
  deals,
  storeName,
  cheapestEver,
}: PriceComparisonChartProps) {
  const data = useMemo<ChartDatum[]>(
    () =>
      deals
        .map((d) => ({ storeName: storeName(d.storeID), price: d.price }))
        .sort((a, b) => a.price - b.price),
    [deals, storeName],
  )

  const cheapest = data[0]?.price ?? 0

  return (
    <div
      role="img"
      aria-label="Bar chart comparing current prices across storefronts"
      className="rounded-md border border-border bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-base font-semibold text-foreground">
          Store price comparison
        </h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Current prices
        </span>
      </div>
      <div className="h-72 w-full">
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
              dataKey="storeName"
              width={150}
              tick={{ fill: 'var(--foreground)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(244,239,230,0.05)' }}
              formatter={(value) => [formatPrice(Number(value)), 'Price']}
              labelFormatter={(label) => String(label)}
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
            <ReferenceLine
              x={cheapestEver}
              stroke="var(--chart-3)"
              strokeDasharray="4 4"
              label={{
                value: `Lowest ever ${formatPrice(cheapestEver)}`,
                fill: 'var(--chart-3)',
                fontSize: 10,
                position: 'insideTopRight',
              }}
            />
            <Bar dataKey="price" radius={[0, 2, 2, 0]} barSize={18}>
              {data.map((entry) => (
                <Cell
                  key={entry.storeName}
                  fill={entry.price === cheapest ? 'var(--chart-1)' : 'var(--chart-4)'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground/70">
        Cheapest store highlighted · red line marks the lowest recorded price
      </p>
    </div>
  )
}
