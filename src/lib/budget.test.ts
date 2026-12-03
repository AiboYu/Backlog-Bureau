import { describe, expect, it } from 'vitest'
import { computeBudgetSummary } from './budget'

describe('computeBudgetSummary', () => {
  it('totals costs, retail, and savings across entries', () => {
    const summary = computeBudgetSummary(
      [
        { price: 17.99, retailPrice: 59.99 },
        { price: 9.99, retailPrice: 19.99 },
      ],
      50,
    )
    expect(summary.totalCost).toBe(27.98)
    expect(summary.retailTotal).toBe(79.98)
    expect(summary.potentialSavings).toBe(52)
    expect(summary.remaining).toBe(22.02)
    expect(summary.overBudget).toBe(false)
  })

  it('flags an over-budget plan', () => {
    const summary = computeBudgetSummary([{ price: 40, retailPrice: 40 }], 30)
    expect(summary.overBudget).toBe(true)
    expect(summary.remaining).toBe(-10)
  })

  it('treats retail below sale as no discount (no negative savings)', () => {
    const summary = computeBudgetSummary([{ price: 10, retailPrice: 5 }], 20)
    expect(summary.potentialSavings).toBe(0)
    expect(summary.retailTotal).toBe(10)
  })

  it('rounds to cents to avoid float noise', () => {
    const summary = computeBudgetSummary(
      [
        { price: 0.1, retailPrice: 0.3 },
        { price: 0.2, retailPrice: 0.2 },
      ],
      1,
    )
    expect(summary.totalCost).toBe(0.3)
    expect(summary.potentialSavings).toBe(0.2)
  })

  it('handles an empty plan', () => {
    const summary = computeBudgetSummary([], 100)
    expect(summary.totalCost).toBe(0)
    expect(summary.remaining).toBe(100)
    expect(summary.overBudget).toBe(false)
  })
})
