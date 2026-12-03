import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient, jsonResponse } from '@/test/utils'
import { FaceOffPage } from './FaceOffPage'

function renderPage() {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>
        <FaceOffPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const cyberpunkSearch = {
  gameID: '202350',
  steamAppID: '1091500',
  cheapest: '17.99',
  external: 'Cyberpunk 2077',
  internalName: 'CYBERPUNK2077',
  thumb: 'https://example.com/c.jpg',
}

const eldenSearch = {
  gameID: '236717',
  steamAppID: '1245620',
  cheapest: '52.69',
  external: 'ELDEN RING',
  internalName: 'ELDENRING',
  thumb: 'https://example.com/e.jpg',
}

const cyberpunkDetail = {
  info: { title: 'Cyberpunk 2077', thumb: 'https://example.com/c.jpg' },
  cheapestPriceEver: { price: '14.99', date: 1742040000 },
  deals: [{ storeID: '1', dealID: 'd1', price: '17.99', retailPrice: '59.99', savings: '70' }],
}

const eldenDetail = {
  info: { title: 'ELDEN RING', thumb: 'https://example.com/e.jpg' },
  cheapestPriceEver: { price: '39.99', date: 1742040000 },
  deals: [{ storeID: '1', dealID: 'd2', price: '52.69', retailPrice: '59.99', savings: '12' }],
}

function stubApi() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/games') && url.includes('title=cyberpunk')) return jsonResponse([cyberpunkSearch])
      if (url.includes('/games') && url.includes('title=elden')) return jsonResponse([eldenSearch])
      if (url.includes('/games') && url.includes('id=202350')) return jsonResponse(cyberpunkDetail)
      if (url.includes('/games') && url.includes('id=236717')) return jsonResponse(eldenDetail)
      if (url.includes('/deals')) {
        return jsonResponse([
          {
            internalName: 'CYBERPUNK2077',
            title: 'Cyberpunk 2077',
            dealID: 'd1',
            storeID: '1',
            gameID: '202350',
            salePrice: '17.99',
            normalPrice: '59.99',
            isOnSale: '1',
            savings: '70',
            metacriticScore: '86',
            steamRatingText: 'Very Positive',
            dealRating: '10.0',
            thumb: 'https://example.com/c.jpg',
          },
          {
            internalName: 'ELDENRING',
            title: 'ELDEN RING',
            dealID: 'd2',
            storeID: '1',
            gameID: '236717',
            salePrice: '52.69',
            normalPrice: '59.99',
            isOnSale: '1',
            savings: '12',
            metacriticScore: '94',
            steamRatingText: 'Overwhelmingly Positive',
            dealRating: '9.0',
            thumb: 'https://example.com/e.jpg',
          },
        ])
      }
      return jsonResponse([])
    }),
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

async function pickGame(slot: 'case a' | 'case b', query: string, resultName: RegExp) {
  const input = screen.getByRole('textbox', { name: new RegExp(`assign to ${slot}`, 'i') })
  fireEvent.change(input, { target: { value: query } })
  const option = await screen.findByRole('option', { name: resultName }, { timeout: 3000 })
  fireEvent.click(option)
}

describe('FaceOffPage', () => {
  it('prompts for two cases before a comparison is possible', () => {
    renderPage()
    expect(screen.getByText(/select two cases/i)).toBeInTheDocument()
  })

  it('renders a head-to-head comparison once two games are selected', async () => {
    stubApi()
    renderPage()

    await pickGame('case a', 'cyberpunk', /cyberpunk 2077/i)
    await pickGame('case b', 'elden', /elden ring/i)

    // Both dossiers render in the side-by-side panels.
    await waitFor(() =>
      expect(screen.getAllByRole('link', { name: /cyberpunk 2077/i }).length).toBeGreaterThan(0),
    )
    expect(screen.getAllByRole('link', { name: /elden ring/i }).length).toBeGreaterThan(0)

    // A factual verdict appears (advantage or too-close).
    await waitFor(() =>
      expect(screen.getByText('Advantage')).toBeInTheDocument(),
    )
    // The advantage ledger compares real figures.
    expect(screen.getByRole('heading', { name: /advantage ledger/i })).toBeInTheDocument()
  })
})
