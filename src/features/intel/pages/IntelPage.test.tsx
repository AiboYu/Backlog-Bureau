import { render, screen } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient, jsonResponse } from '@/test/utils'
import { WatchlistProvider } from '@/features/watchlist/WatchlistProvider'
import type { WatchlistItem } from '@/types/domain'
import { IntelPage } from './IntelPage'

const STORAGE_KEY = 'backlog-bureau:watchlist'

const items: WatchlistItem[] = [
  { gameID: '111', title: 'Game One', addedAt: 1, targetPrice: 12 },
  { gameID: '222', title: 'Game Two', addedAt: 2, targetPrice: 25 },
]

function renderPage() {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <WatchlistProvider>
        <MemoryRouter>
          <IntelPage />
        </MemoryRouter>
      </WatchlistProvider>
    </QueryClientProvider>,
  )
}

function stubGameDetails() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('id=111')) {
        return jsonResponse({
          info: { title: 'Game One' },
          cheapestPriceEver: { price: '5' },
          deals: [{ storeID: '1', dealID: 'a', price: '10', retailPrice: '20', savings: '50' }],
        })
      }
      if (url.includes('id=222')) {
        return jsonResponse({
          info: { title: 'Game Two' },
          cheapestPriceEver: { price: '18' },
          deals: [{ storeID: '1', dealID: 'b', price: '30', retailPrice: '50', savings: '40' }],
        })
      }
      return jsonResponse([])
    }),
  )
}

beforeEach(() => {
  window.localStorage.clear()
})

describe('IntelPage', () => {
  it('shows an empty state when the watchlist is empty', () => {
    renderPage()
    expect(screen.getByText(/no intelligence to analyze/i)).toBeInTheDocument()
  })

  it('aggregates portfolio value, savings, and targets from live data', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    stubGameDetails()
    renderPage()

    // Wait for the analyst note (derived from resolved prices) to appear.
    await screen.findByText(/acquiring all 2 tracked cases/i)

    // Portfolio value $40.00, potential savings $30.00, one target met.
    expect(screen.getAllByText('$40.00').length).toBeGreaterThan(0)
    expect(screen.getAllByText('$30.00').length).toBeGreaterThan(0)
    expect(screen.getByText('1/2')).toBeInTheDocument()
    expect(screen.getByText(/analyst's notes/i)).toBeInTheDocument()
  })

  it('degrades to a no-live-data state when prices cannot be resolved', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.includes('id=111') || url.includes('id=222')) {
          return jsonResponse({
            info: { title: 'Unknown' },
            cheapestPriceEver: { price: '0' },
            deals: [],
          })
        }
        return jsonResponse([])
      }),
    )
    renderPage()

    await screen.findByText(/no live price data/i)
    expect(screen.getAllByText('—').length).toBeGreaterThan(0)
  })
})
