import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient, jsonResponse } from '@/test/utils'
import { QueryClientProvider } from '@tanstack/react-query'
import { DiscoverPage } from './DiscoverPage'

function renderPage() {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>
        <DiscoverPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const storesPayload = [
  { storeID: '1', storeName: 'Steam', isActive: 1, images: { banner: '', logo: '', icon: '' } },
  {
    storeID: '2',
    storeName: 'GamersGate',
    isActive: 1,
    images: { banner: '', logo: '', icon: '' },
  },
]

const dealsPayload = [
  {
    internalName: 'CYBERPUNK2077',
    title: 'Cyberpunk 2077',
    dealID: 'd1',
    storeID: '1',
    gameID: '202350',
    salePrice: '17.99',
    normalPrice: '59.99',
    isOnSale: '1',
    savings: '70.000000',
    metacriticScore: '86',
    dealRating: '10.0',
    thumb: 'https://example.com/c.jpg',
  },
  {
    internalName: 'CYBERPUNK2077',
    title: 'Cyberpunk 2077',
    dealID: 'd2',
    storeID: '2',
    gameID: '202350',
    salePrice: '19.99',
    normalPrice: '59.99',
    isOnSale: '1',
    savings: '66.000000',
    metacriticScore: '86',
    dealRating: '10.0',
    thumb: 'https://example.com/c.jpg',
  },
]

const searchPayload = [
  {
    gameID: '236717',
    steamAppID: '1245620',
    cheapest: '52.69',
    external: 'ELDEN RING',
    internalName: 'ELDENRING',
    thumb: 'https://example.com/e.jpg',
  },
]

function stubApi() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/stores')) return jsonResponse(storesPayload)
      if (url.includes('/games')) return jsonResponse(searchPayload)
      if (url.includes('/deals')) return jsonResponse(dealsPayload)
      return jsonResponse([])
    }),
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('DiscoverPage', () => {
  it('renders deduplicated live deals in browse mode', async () => {
    stubApi()
    renderPage()

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: /cyberpunk 2077/i })).toBeInTheDocument(),
    )
    // Two store deals collapsed into a single case card.
    expect(screen.getAllByRole('heading', { name: /cyberpunk 2077/i })).toHaveLength(1)
    expect(screen.getByText('$17.99')).toBeInTheDocument()
    expect(screen.getByText('86')).toBeInTheDocument()
  })

  it('switches to title search when a query is entered', async () => {
    stubApi()
    renderPage()

    const input = screen.getByRole('textbox', { name: /search the catalog/i })
    fireEvent.change(input, { target: { value: 'elden' } })

    await waitFor(
      () => expect(screen.getByRole('heading', { name: /elden ring/i })).toBeInTheDocument(),
      { timeout: 3000 },
    )
    expect(screen.getByText('$52.69')).toBeInTheDocument()
  })

  it('shows an empty state when search returns no results', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.includes('/stores')) return jsonResponse(storesPayload)
        return jsonResponse([])
      }),
    )
    renderPage()

    const input = screen.getByRole('textbox', { name: /search the catalog/i })
    fireEvent.change(input, { target: { value: 'zzzz-no-such-game' } })

    await waitFor(() => expect(screen.getByText(/no cases match/i)).toBeInTheDocument(), {
      timeout: 3000,
    })
  })
})
