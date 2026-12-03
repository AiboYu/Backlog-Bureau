/** A single purchase line: a game's current best price and its retail price. */
export interface BudgetEntry {
  price: number
  retailPrice: number
}

/** Aggregated budget math, rounded to cents. */
export interface BudgetSummary {
  totalCost: number
  retailTotal: number
  /** Retail total minus paid total (the discount captured by buying now). */
  potentialSavings: number
  remaining: number
  /** True when total cost exceeds the spending ceiling. */
  overBudget: boolean
}

const round2 = (value: number): number => Math.round(value * 100) / 100

/**
 * Compute budget totals from purchase lines.
 *
 * Savings are derived from the difference between retail and sale price, so a
 * game that is not discounted contributes `0` to `potentialSavings`.
 */
export function computeBudgetSummary(entries: BudgetEntry[], budget: number): BudgetSummary {
  const totalCost = round2(entries.reduce((sum, e) => sum + e.price, 0))
  const retailTotal = round2(entries.reduce((sum, e) => sum + Math.max(e.retailPrice, e.price), 0))
  const potentialSavings = round2(Math.max(retailTotal - totalCost, 0))
  const remaining = round2(budget - totalCost)
  return { totalCost, retailTotal, potentialSavings, remaining, overBudget: remaining < 0 }
}
