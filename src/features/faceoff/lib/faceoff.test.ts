import { describe, expect, it } from 'vitest'
import { computeFaceOff, type GameStats } from './faceoff'

function stats(overrides: Partial<GameStats>): GameStats {
  return {
    gameID: '1',
    title: 'Game',
    currentPrice: 20,
    historicalLow: 10,
    savingsPercent: 50,
    metacriticScore: 80,
    storeCount: 3,
    ...overrides,
  }
}

describe('computeFaceOff', () => {
  it('awards each dimension to the strictly better side', () => {
    const result = computeFaceOff(
      stats({
        gameID: 'a',
        currentPrice: 10,
        savingsPercent: 70,
        metacriticScore: 90,
        historicalLow: 8,
      }),
      stats({
        gameID: 'b',
        currentPrice: 30,
        savingsPercent: 20,
        metacriticScore: 70,
        historicalLow: 25,
      }),
    )
    expect(result.advantages.map((a) => a.winner)).toEqual(['a', 'a', 'a', 'a'])
    expect(result.verdict).toBe('a')
  })

  it('resolves missing data to a tie instead of fabricating an advantage', () => {
    const result = computeFaceOff(
      stats({ gameID: 'a', metacriticScore: undefined }),
      stats({ gameID: 'b', metacriticScore: 90 }),
    )
    const critic = result.advantages.find((a) => a.key === 'critic')
    expect(critic?.winner).toBe('tie')
  })

  it('declares a draw when both sides win the same number of dimensions', () => {
    // A wins price + critic; B wins savings + history.
    const result = computeFaceOff(
      stats({
        gameID: 'a',
        currentPrice: 10,
        historicalLow: 5,
        savingsPercent: 20,
        metacriticScore: 90,
      }),
      stats({
        gameID: 'b',
        currentPrice: 30,
        historicalLow: 28,
        savingsPercent: 40,
        metacriticScore: 70,
      }),
    )
    expect(result.verdict).toBe('draw')
  })

  it('uses distance to historical low for the history dimension', () => {
    // A is $2 above its floor, B is $10 above its floor → A is closer.
    const result = computeFaceOff(
      stats({ gameID: 'a', currentPrice: 12, historicalLow: 10 }),
      stats({ gameID: 'b', currentPrice: 30, historicalLow: 20 }),
    )
    const history = result.advantages.find((a) => a.key === 'history')
    expect(history?.winner).toBe('a')
  })

  it('treats a zero historical low as missing data', () => {
    const result = computeFaceOff(
      stats({ gameID: 'a', currentPrice: 10, historicalLow: 0 }),
      stats({ gameID: 'b', currentPrice: 20, historicalLow: 15 }),
    )
    const history = result.advantages.find((a) => a.key === 'history')
    expect(history?.winner).toBe('tie')
  })
})
