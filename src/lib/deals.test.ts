import { describe, expect, it } from 'vitest'
import type { Deal } from '@/types/cheapshark'
import { bestDeal, dedupeDealsByGame } from './deals'

function deal(overrides: Partial<Deal>): Deal {
  return {
    internalName: 'GAME',
    title: 'Game',
    dealID: 'd',
    storeID: '1',
    gameID: '100',
    salePrice: 10,
    normalPrice: 20,
    isOnSale: true,
    savingsPercent: 50,
    dealRating: 8,
    thumb: '',
    ...overrides,
  }
}

describe('dedupeDealsByGame', () => {
  it('keeps a single cheapest deal per game', () => {
    const deals = [
      deal({ gameID: '1', storeID: '1', salePrice: 19.99, savingsPercent: 0 }),
      deal({ gameID: '1', storeID: '2', salePrice: 9.99, savingsPercent: 50 }),
      deal({ gameID: '2', storeID: '3', salePrice: 4.99, savingsPercent: 75 }),
    ]
    const result = dedupeDealsByGame(deals)
    expect(result).toHaveLength(2)
    const game1 = result.find((d) => d.gameID === '1')
    expect(game1?.salePrice).toBe(9.99)
    expect(game1?.storeID).toBe('2')
  })

  it('breaks price ties toward the higher discount', () => {
    const deals = [
      deal({ gameID: '1', storeID: '1', salePrice: 10, savingsPercent: 0 }),
      deal({ gameID: '1', storeID: '2', salePrice: 10, savingsPercent: 80 }),
    ]
    const [result] = dedupeDealsByGame(deals)
    expect(result.savingsPercent).toBe(80)
  })

  it('returns an empty array for empty input', () => {
    expect(dedupeDealsByGame([])).toEqual([])
  })
})

describe('bestDeal', () => {
  it('returns the lowest-priced deal', () => {
    const result = bestDeal([
      deal({ storeID: '1', salePrice: 19.99 }),
      deal({ storeID: '2', salePrice: 9.99 }),
      deal({ storeID: '3', salePrice: 12.5 }),
    ])
    expect(result?.salePrice).toBe(9.99)
  })

  it('returns undefined for an empty list', () => {
    expect(bestDeal([])).toBeUndefined()
  })
})
