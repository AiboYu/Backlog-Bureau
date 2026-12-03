import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Deal } from '@/types/cheapshark'

interface SavingsHistogramProps {
  deals: Deal[]
}

const BUCKETS = [
  { label: '0–24%', min: 0, max: 25, fill: 'var(--chart-4)' },
  { label: '25–49%', min: 25, max: 50, fill: 'var(--chart-4)' },
  { label: '50–74%', min: 50, max: 75, fill: 'var(--chart-2)' },
  { label: '75%+', min: 75, max: Number.POSITIVE_INFINITY, fill: 'var(--chart-3)' },
]

/**
 * Distribution of live discounts across savings tiers, so the deepest cuts
 * stand out at a glance.
 */
export function SavingsHistogram({ deals }: SavingsHistogramProps) {
  const data = useMemo(
    () =>
      BUCKETS.map((bucket) => ({
        label: bucket.label,
        count: deals.filter((d) => d.savingsPercent >= bucket.min && d.savingsPercent < bucket.max)
          .length,
        fill: bucket.fill,
      })),
    [deals],
  )

  return (
    <div
      role="img"
      aria-label="Histogram of live deals by discount tier"
      className="rounded-md border border-border bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-base font-semibold text-foreground">Discount spread</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {deals.length} deals
        </span>
      </div>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: -24 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{
                fill: 'var(--muted-foreground)',
                fontSize: 11,
                fontFamily: 'var(--font-mono)',
              }}
              axisLine={{ stroke: 'var(--border)' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{
                fill: 'var(--muted-foreground)',
                fontSize: 11,
                fontFamily: 'var(--font-mono)',
              }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(244,239,230,0.05)' }}
              formatter={(value) => [Number(value), 'Deals']}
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
