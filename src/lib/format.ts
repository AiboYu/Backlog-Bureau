/** Format a numeric price as a compact USD string ("Free" when zero). */
export function formatPrice(value: number): string {
  if (value <= 0) return 'Free'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

/** Build a bureau case-file number from a raw identifier. */
export function buildFileNumber(id: string | number): string {
  return `CASE-${String(id).padStart(7, '0')}`
}

/** Format a savings percentage as a whole number ("70%"). */
export function formatSavings(value: number): string {
  return `${Math.round(value)}%`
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
