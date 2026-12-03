import { render, screen, waitFor } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient, jsonResponse } from '@/test/utils'
import { WatchlistProvider } from '@/features/watchlist/WatchlistProvider'
import type { WatchlistItem } from '@/types/domain'
import { WatchlistPage } from './WatchlistPage'

const STORAGE_KEY = 'backlog-bureau:watchlist'

function renderPage() {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <WatchlistProvider>
        <MemoryRouter>
          <WatchlistPage />
        </MemoryRouter>
      </WatchlistProvider>
    </QueryClientProvider>,
  )
}

const item: WatchlistItem = {
  gameID: '202350',
  title: 'Cyberpunk 2077',
  thumb: 'https://example.com/t.jpg',
  addedAt: 1700000000000,
  targetPrice: 10,
}

const detailPayload = {
  info: { title: 'Cyberpunk 2077', thumb: 'https://example.com/t.jpg' },
  cheapestPriceEver: { price: '7.99', date: 1742040000 },
  deals: [{ storeID: '1', dealID: 'd1%3D', price: '9.99', retailPrice: '39.99', savings: '75.000000' }],
}

function stubGameDetail() {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(detailPayload)))
}

beforeEach(() => {
  window.localStorage.clear()
})

describe('WatchlistPage', () => {
  it('shows a polished empty state when nothing is under surveillance', () => {
    renderPage()
    expect(screen.getByText(/no cases under surveillance/i)).toBeInTheDocument()
  })

  it('renders surveilled cases with live prices and target status', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([item]))
    stubGameDetail()
    renderPage()

    await waitFor(() =>
      expect(screen.getByRole('link', { name: /cyberpunk 2077/i })).toBeInTheDocument(),
    )
    expect(screen.getByText(/CASE-0202350/i)).toBeInTheDocument()
    // Current best price resolves from the mocked dossier (also shown in the
    // "potential spend" summary, so at least one match).
    await screen.findAllByText('$9.99')
    // Historical low and savings render alongside.
    expect(screen.getByText('$7.99')).toBeInTheDocument()
    expect(screen.getByText('75%')).toBeInTheDocument()
    // Target of $10 is met by a $9.99 current price.
    expect(screen.getByText('Target met')).toBeInTheDocument()
  })

  it('flags a target that has not been met yet', async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ ...item, targetPrice: 5 }]),
    )
    stubGameDetail()
    renderPage()

    await waitFor(() =>
      expect(screen.getByRole('link', { name: /cyberpunk 2077/i })).toBeInTheDocument(),
    )
    await screen.findAllByText('$9.99')
    expect(screen.getByText('Target pending')).toBeInTheDocument()
  })
})
