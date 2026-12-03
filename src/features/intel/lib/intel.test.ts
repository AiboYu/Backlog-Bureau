import { describe, expect, it } from 'vitest'
import type { GameDetail } from '@/types/cheapshark'
import type { WatchlistItem } from '@/types/domain'
import { buildInsights, computeIntelReport, dollarSavings } from './intel'

const detail = (price: number, retail: number, savings: number): GameDetail => ({
  info: { title: 'Game' },
  cheapestPriceEver: { price: 5 },
  deals: [{ storeID: '1', dealID: 'a', price, retailPrice: retail, savingsPercent: savings }],
})

describe('computeIntelReport', () => {
  it('returns a zeroed report for an empty watchlist', () => {
    const report = computeIntelReport([], [])
    expect(report.totalTracked).toBe(0)
    expect(report.currentValue).toBe(0)
    expect(report.potentialSavings).toBe(0)
    expect(report.hasPricedData).toBe(false)
    expect(buildInsights(report, 0)).toEqual([])
  })

  it('sums current value and potential savings from priced games', () => {
    const items: WatchlistItem[] = [
      { gameID: '1', title: 'A', addedAt: 1 },
      { gameID: '2', title: 'B', addedAt: 2 },
    ]
    // A: $10 vs $20 retail (50% off, $10 saved). B: $30 vs $50 ($20 saved).
    const report = computeIntelReport(items, [detail(10, 20, 50), detail(30, 50, 40)])
    expect(report.hasPricedData).toBe(true)
    expect(report.currentValue).toBe(40)
    expect(report.retailValue).toBe(70)
    expect(report.potentialSavings).toBe(30)
    expect(report.potentialSavingsPercent).toBeCloseTo((30 / 70) * 100)
    expect(report.bestDiscount?.gameID).toBe('1')
    expect(report.bestDollarSavings?.gameID).toBe('2')
  })

  it('treats a missing dossier as no price rather than zero', () => {
    const items: WatchlistItem[] = [
      { gameID: '1', title: 'A', addedAt: 1 },
      { gameID: '2', title: 'B', addedAt: 2 },
    ]
    const report = computeIntelReport(items, [undefined, detail(12, 12, 0)])
    expect(report.priced).toHaveLength(1)
    expect(report.currentValue).toBe(12)
    // A $12 game at $12 retail has no discount.
    expect(report.potentialSavings).toBe(0)
  })

  it('counts target achievement against live prices', () => {
    const items: WatchlistItem[] = [
      { gameID: '1', title: 'A', addedAt: 1, targetPrice: 8 },
      { gameID: '2', title: 'B', addedAt: 2, targetPrice: 25 },
      { gameID: '3', title: 'C', addedAt: 3 },
    ]
    // A: $5 <= $8 target → met. B: $30 > $25 → pending.
    const report = computeIntelReport(items, [
      detail(5, 10, 50),
      detail(30, 40, 25),
      detail(7, 7, 0),
    ])
    expect(report.targetsSet).toBe(2)
    expect(report.targetsMet).toBe(1)
    expect(report.targetsPending).toBe(1)
  })

  it('never produces negative savings', () => {
    const items: WatchlistItem[] = [{ gameID: '1', title: 'A', addedAt: 1 }]
    // Retail below current (bad data) is clamped to the current price.
    const report = computeIntelReport(items, [
      {
        info: { title: 'A' },
        cheapestPriceEver: { price: 0 },
        deals: [{ storeID: '1', dealID: 'a', price: 20, retailPrice: 10, savingsPercent: 0 }],
      },
    ])
    expect(report.potentialSavings).toBe(0)
    expect(dollarSavings(report.games[0])).toBe(0)
  })
})

describe('buildInsights', () => {
  it('reports budget headroom when within budget', () => {
    const items: WatchlistItem[] = [{ gameID: '1', title: 'A', addedAt: 1 }]
    const report = computeIntelReport(items, [detail(10, 20, 50)])
    const insights = buildInsights(report, 30)
    expect(insights.join(' ')).toMatch(/leaves \$20\.00/)
  })

  it('reports an over-budget position', () => {
    const items: WatchlistItem[] = [{ gameID: '1', title: 'A', addedAt: 1 }]
    const report = computeIntelReport(items, [detail(10, 20, 50)])
    const insights = buildInsights(report, 5)
    expect(insights.join(' ')).toMatch(/exceed your \$5\.00 budget by \$5\.00/)
  })
})
