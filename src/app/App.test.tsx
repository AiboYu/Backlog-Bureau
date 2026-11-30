import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '@/test/utils'
import { App } from './App'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('renders the bureau shell', async () => {
    // The homepage fetches live deals; stub the network so the shell renders deterministically.
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([])))
    render(<App />)
    expect(screen.getByRole('heading', { name: /backlog bureau/i })).toBeInTheDocument()
    // Settle the deals query to avoid a post-render act warning.
    await screen.findByText(/no active cases on file/i)
  })
})
