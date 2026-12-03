import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '@/test/utils'
import { buildDealRedirectUrl, getDeals, searchGames, sortDescFlag } from './cheapshark'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('searchGames', () => {
  it('normalizes search results', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse([
          {
            gameID: '202350',
            steamAppID: '1091500',
            cheapest: '17.99',
            external: 'Cyberpunk 2077',
            internalName: 'CYBERPUNK2077',
            thumb: 'https://cdn.example.com/t.jpg',
          },
        ]),
      ),
    )
    const results = await searchGames('cyberpunk')
    expect(results).toHaveLength(1)
    expect(results[0]).toMatchObject({ gameID: '202350', cheapest: 17.99, title: 'Cyberpunk 2077' })
  })
})

describe('getDeals', () => {
  it('serializes onSale/desc flags to 1/0 and normalizes', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse([
        {
          internalName: 'A',
          title: 'Game A',
          dealID: 'd%3D',
          storeID: '1',
          gameID: '1',
          salePrice: '9.99',
          normalPrice: '19.99',
          isOnSale: '1',
          savings: '50.000000',
          dealRating: '9.5',
          thumb: 'https://cdn.example.com/t.jpg',
        },
      ]),
    )
    vi.stubGlobal('fetch', fetchMock)
    // `Price` honors `desc` at face value, so descending=true → desc=1.
    const deals = await getDeals({ onSale: true, upperPrice: 20, sortBy: 'Price', desc: true })
    const url = fetchMock.mock.calls[0][0] as string
    expect(url).toContain('onSale=1')
    expect(url).toContain('desc=1')
    expect(url).toContain('upperPrice=20')
    expect(deals[0]).toMatchObject({ salePrice: 9.99, isOnSale: true, savingsPercent: 50 })
  })

  it('inverts the desc flag for natural-descending fields', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([]))
    vi.stubGlobal('fetch', fetchMock)
    // Savings is naturally descending, so "descending" intent maps to desc=0.
    await getDeals({ sortBy: 'Savings', desc: true })
    const url = fetchMock.mock.calls[0][0] as string
    expect(url).toContain('sortBy=Savings')
    expect(url).toContain('desc=0')
  })
})

describe('sortDescFlag', () => {
  it('honors descending at face value for Price and Title', () => {
    expect(sortDescFlag('Price', true)).toBe(1)
    expect(sortDescFlag('Price', false)).toBe(0)
    expect(sortDescFlag('Title', true)).toBe(1)
    expect(sortDescFlag('Title', false)).toBe(0)
  })

  it('inverts descending for natural-descending fields', () => {
    expect(sortDescFlag('Savings', true)).toBe(0)
    expect(sortDescFlag('Savings', false)).toBe(1)
    expect(sortDescFlag('Metacritic', true)).toBe(0)
    expect(sortDescFlag('Metacritic', false)).toBe(1)
    expect(sortDescFlag('Deal Rating', true)).toBe(0)
    expect(sortDescFlag('Reviews', true)).toBe(0)
    expect(sortDescFlag('Recent', true)).toBe(0)
  })
})

describe('buildDealRedirectUrl', () => {
  it('passes the URL-encoded deal id through as-is', () => {
    expect(buildDealRedirectUrl('abc%3D')).toBe(
      'https://www.cheapshark.com/redirect?dealID=abc%3D',
    )
  })

  it('preserves base64 plus and slash characters', () => {
    expect(buildDealRedirectUrl('nElHdz4mfGHOefEMRTpTnrjE5pvPoQzCxzW%2BG51Wd1s%3D')).toBe(
      'https://www.cheapshark.com/redirect?dealID=nElHdz4mfGHOefEMRTpTnrjE5pvPoQzCxzW%2BG51Wd1s%3D',
    )
  })
})
