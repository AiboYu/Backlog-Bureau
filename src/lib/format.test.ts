import { describe, expect, it } from 'vitest'
import {
  buildFileNumber,
  formatCount,
  formatDate,
  formatMetacritic,
  formatPrice,
  formatSavings,
} from './format'

describe('formatPrice', () => {
  it('formats a positive price as USD', () => {
    expect(formatPrice(17.99)).toBe('$17.99')
  })

  it('returns "Free" for zero', () => {
    expect(formatPrice(0)).toBe('Free')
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
