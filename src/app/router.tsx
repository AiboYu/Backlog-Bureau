import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { PlaceholderPage } from '@/components/layout/PlaceholderPage'
import { HomePage } from '@/features/home/pages/HomePage'

// Route-level code splitting: the dossier pulls in Recharts, so keep it out of
// the initial bundle.
const DiscoverPage = lazy(() =>
  import('@/features/discover/pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage })),
)
const GameDossierPage = lazy(() =>
  import('@/features/game/pages/GameDossierPage').then((m) => ({ default: m.GameDossierPage })),
)
const DealsRadarPage = lazy(() =>
  import('@/features/deals/pages/DealsRadarPage').then((m) => ({ default: m.DealsRadarPage })),
)
const WatchlistPage = lazy(() =>
  import('@/features/watchlist/pages/WatchlistPage').then((m) => ({ default: m.WatchlistPage })),
)
const BudgetPage = lazy(() =>
  import('@/features/budget/pages/BudgetPage').then((m) => ({ default: m.BudgetPage })),
)
const FaceOffPage = lazy(() =>
  import('@/features/faceoff/pages/FaceOffPage').then((m) => ({ default: m.FaceOffPage })),
)

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="discover" element={<DiscoverPage />} />
        <Route path="game/:id" element={<GameDossierPage />} />
        <Route path="deals" element={<DealsRadarPage />} />
        <Route path="watchlist" element={<WatchlistPage />} />
        <Route path="budget" element={<BudgetPage />} />
        <Route path="faceoff" element={<FaceOffPage />} />
        <Route
          path="intel"
          element={
            <PlaceholderPage
              eyebrow="Analysis"
              title="Intelligence Report"
              description="Aggregate findings from your investigations."
              code="INTEL"
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
