/** Format a monetary amount as USD, always as currency (zero → "$0.00"). */
export function formatMoney(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

/**
 * Format a game price, rendering zero as "Free".
 *
 * Use this for genuinely free games (a $0 sale price); for *calculated* sums
 * and balances (remaining budget, savings, distances) use {@link formatMoney}
 * so a zero still reads as "$0.00".
 */
export function formatPrice(value: number): string {
  if (value <= 0) return 'Free'
  return formatMoney(value)
}

/** Build a bureau case-file number from a raw identifier. */
export function buildFileNumber(id: string | number): string {
  return `CASE-${String(id).padStart(7, '0')}`
}

/** Format a savings percentage as a whole number ("70%"). */
export function formatSavings(value: number): string {
  return `${Math.round(value)}%`
}

/** Truncate a label to `max` characters with an ellipsis (for cramped chart axes). */
export function truncateLabel(value: string, max = 22): string {
  if (value.length <= max) return value
  return `${value.slice(0, max - 1).trimEnd()}…`
}

/** Format a Unix timestamp (seconds) as a short date ("Mar 2025"); "—" when absent. */
export function formatDate(unixSeconds: number | undefined): string {
  if (unixSeconds === undefined) return '—'
  const date = new Date(unixSeconds * 1000)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(date)
}

/** Format a large count compactly ("7.8K"); "—" when absent. */
export function formatCount(value: number | undefined): string {
  if (value === undefined) return '—'
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(
    value,
  )
}

/**
 * Format a Metacritic score, treating `0`/`undefined` as "no score" (CheapShark
 * reports an absent Metacritic rating as `"0"`).
 */
export function formatMetacritic(score: number | undefined): string {
  return score && score > 0 ? String(score) : 'N/A'
}
