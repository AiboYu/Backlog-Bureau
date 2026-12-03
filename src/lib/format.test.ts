import { describe, expect, it } from 'vitest'
import {
  buildFileNumber,
  formatCount,
  formatDate,
  formatMetacritic,
  formatMoney,
  formatPrice,
  formatSavings,
  truncateLabel,
} from './format'

describe('formatPrice', () => {
  it('formats a positive price as USD', () => {
    expect(formatPrice(17.99)).toBe('$17.99')
  })

  it('returns "Free" for zero', () => {
    expect(formatPrice(0)).toBe('Free')
  })
})

describe('formatMoney', () => {
  it('renders zero as $0.00, never "Free"', () => {
    expect(formatMoney(0)).toBe('$0.00')
  })

  it('renders positive amounts as currency', () => {
    expect(formatMoney(17.99)).toBe('$17.99')
  })

  it('renders negative amounts with a minus sign', () => {
    expect(formatMoney(-5)).toBe('-$5.00')
  })
})

describe('buildFileNumber', () => {
  it('prepends CASE- and pads to 7 digits', () => {
    expect(buildFileNumber('123')).toBe('CASE-0000123')
  })
})

describe('formatSavings', () => {
  it('rounds to a whole percentage', () => {
    expect(formatSavings(70.4)).toBe('70%')
  })
})

describe('truncateLabel', () => {
  it('leaves short labels intact', () => {
    expect(truncateLabel('ELDEN RING', 22)).toBe('ELDEN RING')
  })

  it('truncates long labels with an ellipsis', () => {
    expect(truncateLabel('Cyberpunk 2077: Phantom Liberty', 12)).toBe('Cyberpunk 2…')
  })
})

describe('formatDate', () => {
  it('formats a Unix timestamp as a short date', () => {
    // Mid-month midday (2025-03-15T12:00:00Z) so the month is stable across timezones.
    expect(formatDate(1742040000)).toBe('Mar 2025')
  })

  it('returns an em dash for undefined', () => {
    expect(formatDate(undefined)).toBe('—')
  })
})

describe('formatCount', () => {
  it('compacts large counts', () => {
    expect(formatCount(7821)).toBe('7.8K')
  })

  it('returns an em dash for undefined', () => {
    expect(formatCount(undefined)).toBe('—')
  })
})

describe('formatMetacritic', () => {
  it('renders a real score', () => {
    expect(formatMetacritic(86)).toBe('86')
  })

  it('treats 0 and undefined as no score', () => {
    expect(formatMetacritic(0)).toBe('N/A')
    expect(formatMetacritic(undefined)).toBe('N/A')
  })
})
