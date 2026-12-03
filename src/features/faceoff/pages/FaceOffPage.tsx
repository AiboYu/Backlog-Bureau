import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight, Swords } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { FileNumber } from '@/components/bureau/FileNumber'
import { SectionHeading } from '@/components/bureau/SectionHeading'
import { StampBadge } from '@/components/bureau/StampBadge'
import { useGame, useGameRatings } from '@/hooks/queries'
import { formatMetacritic, formatMoney, formatPrice, formatSavings } from '@/lib/format'
import type { GameDetail, GameSearchResult } from '@/types/cheapshark'
import type { GameRatings } from '@/hooks/queries/useGameRatings'
import { cn } from '@/lib/utils'
import { computeFaceOff, type GameStats } from '../lib/faceoff'
import { GamePicker } from '../components/GamePicker'

function toStats(
  gameID: string,
  title: string,
  detail?: GameDetail,
  ratings?: GameRatings,
): GameStats {
  const prices = detail?.deals.map((d) => d.price) ?? []
  const currentBest = prices.length > 0 ? Math.min(...prices) : undefined
  const bestSavings = detail?.deals.reduce((max, d) => Math.max(max, d.savingsPercent), 0) ?? 0
  const low = detail?.cheapestPriceEver.price
  return {
    gameID,
    title,
    currentPrice: currentBest,
    historicalLow: low !== undefined && low > 0 ? low : undefined,
    savingsPercent: bestSavings > 0 ? bestSavings : undefined,
    metacriticScore: ratings?.metacriticScore,
    storeCount: detail?.deals.length ?? 0,
  }
}

function StatLine({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-border py-2.5">
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </dt>
      <dd
        className={cn(
          'font-mono text-sm font-semibold',
          accent ? 'text-primary' : 'text-foreground',
        )}
      >
        {value}
      </dd>
    </div>
  )
}

interface GamePanelProps {
  slot: 'A' | 'B'
  game: GameSearchResult
  stats: GameStats
  ratings?: GameRatings
}

function GamePanel({ slot, game, stats, ratings }: GamePanelProps) {
  const distance =
    stats.currentPrice !== undefined && stats.historicalLow !== undefined
      ? stats.currentPrice - stats.historicalLow
      : undefined

  return (
    <div className="min-w-0 rounded-md border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <FileNumber id={game.gameID} />
        <StampBadge status={slot === 'A' ? 'verified' : 'on-sale'} label={`Case ${slot}`} />
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-[3px] border border-border bg-muted">
          {game.thumb ? (
            <img
              src={game.thumb}
              alt={`${game.title} evidence`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="grid h-full w-full place-items-center font-display text-2xl font-bold text-foreground/10">
              {game.title.charAt(0)}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <Link
            to={`/game/${game.gameID}`}
            className="inline-flex items-center gap-1 font-display text-lg font-semibold leading-snug text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="truncate">{game.title}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          </Link>
        </div>
      </div>

      <dl className="mt-4">
        <StatLine
          label="Current best"
          value={stats.currentPrice !== undefined ? formatPrice(stats.currentPrice) : '—'}
          accent
        />
        <StatLine
          label="Historical low"
          value={stats.historicalLow !== undefined ? formatPrice(stats.historicalLow) : '—'}
        />
        <StatLine
          label="Best savings"
          value={stats.savingsPercent !== undefined ? formatSavings(stats.savingsPercent) : '—'}
        />
        <StatLine label="Critic score" value={formatMetacritic(stats.metacriticScore)} />
        <StatLine label="Steam rating" value={ratings?.steamRatingText ?? '—'} />
        <StatLine label="Storefronts" value={String(stats.storeCount)} />
        <StatLine
          label="Above all-time low"
          value={distance !== undefined ? `${formatMoney(distance)}` : '—'}
        />
      </dl>
    </div>
  )
}

interface ComparisonChartProps {
  statsA: GameStats
  statsB: GameStats
  titleA: string
  titleB: string
}

function ComparisonChart({ statsA, statsB, titleA, titleB }: ComparisonChartProps) {
  const data = useMemo(() => {
    const rows: { metric: string; a: number; b: number }[] = []
    if (statsA.currentPrice !== undefined && statsB.currentPrice !== undefined) {
      rows.push({ metric: 'Current', a: statsA.currentPrice, b: statsB.currentPrice })
    }
    if (statsA.historicalLow !== undefined && statsB.historicalLow !== undefined) {
      rows.push({ metric: 'Hist. low', a: statsA.historicalLow, b: statsB.historicalLow })
    }
    return rows
  }, [statsA, statsB])

  if (data.length === 0) {
    return (
      <div className="rounded-md border border-border bg-card p-6 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          No comparable price data on file
        </p>
      </div>
    )
  }

  return (
    <div
      role="img"
      aria-label="Bar chart comparing current and historical prices for both games"
      className="rounded-md border border-border bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-base font-semibold text-foreground">Price comparison</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Recorded prices only
        </span>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="metric"
              tick={{
                fill: 'var(--muted-foreground)',
                fontSize: 11,
                fontFamily: 'var(--font-mono)',
              }}
              axisLine={{ stroke: 'var(--border)' }}
              tickLine={false}
            />
            <YAxis
              tick={{
                fill: 'var(--muted-foreground)',
                fontSize: 11,
                fontFamily: 'var(--font-mono)',
              }}
              tickFormatter={(value: number) => `$${value}`}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(244,239,230,0.05)' }}
              formatter={(value, name) => [
                formatPrice(Number(value)),
                name === 'a' ? titleA : titleB,
              ]}
              contentStyle={{
                background: 'var(--popover)',
                border: '1px solid var(--border)',
                borderRadius: 3,
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
              }}
              itemStyle={{ color: 'var(--foreground)' }}
              labelStyle={{ color: 'var(--muted-foreground)' }}
            />
            <Legend
              formatter={(value) => (value === 'a' ? titleA : titleB)}
              wrapperStyle={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                color: 'var(--muted-foreground)',
              }}
            />
            <Bar dataKey="a" fill="var(--chart-1)" radius={[2, 2, 0, 0]} barSize={24} />
            <Bar dataKey="b" fill="var(--chart-4)" radius={[2, 2, 0, 0]} barSize={24} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export function FaceOffPage() {
  const [gameA, setGameA] = useState<GameSearchResult | null>(null)
  const [gameB, setGameB] = useState<GameSearchResult | null>(null)

  const aQuery = useGame(gameA?.gameID)
  const bQuery = useGame(gameB?.gameID)
  const aRatings = useGameRatings(gameA?.gameID, gameA?.title)
  const bRatings = useGameRatings(gameB?.gameID, gameB?.title)

  const statsA = gameA ? toStats(gameA.gameID, gameA.title, aQuery.data, aRatings.data) : undefined
  const statsB = gameB ? toStats(gameB.gameID, gameB.title, bQuery.data, bRatings.data) : undefined

  const result = statsA && statsB ? computeFaceOff(statsA, statsB) : null

  return (
    <div>
      <SectionHeading
        eyebrow="Comparative Analysis"
        title="Game Face-Off"
        description="Pit two cases against each other across price, discount, and ratings — using recorded figures only."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-primary">
            Case A
          </p>
          <GamePicker
            label="Case A"
            selected={gameA}
            onSelect={setGameA}
            onClear={() => setGameA(null)}
            disabledGameId={gameB?.gameID}
          />
        </div>
        <div className="min-w-0">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-secondary">
            Case B
          </p>
          <GamePicker
            label="Case B"
            selected={gameB}
            onSelect={setGameB}
            onClear={() => setGameB(null)}
            disabledGameId={gameA?.gameID}
          />
        </div>
      </div>

      {!gameA || !gameB ? (
        <div className="mt-10 flex flex-col items-center rounded-md border border-border bg-card p-10 text-center">
          <div className="grid h-14 w-14 place-items-center border border-primary/30 bg-primary/5">
            <Swords className="h-6 w-6 text-primary" aria-hidden />
          </div>
          <h2 className="mt-5 font-display text-lg font-semibold text-foreground">
            {gameA || gameB ? 'One more case to file' : 'Select two cases'}
          </h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Search for two games above to open a head-to-head comparison.
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-6">
          {/* Verdict */}
          <div className="flex flex-col items-center gap-3 rounded-md border border-border bg-card p-6 text-center">
            {result?.verdict === 'a' || result?.verdict === 'b' ? (
              <>
                <StampBadge status="verified" label="Advantage" />
                <p className="font-display text-xl font-semibold text-foreground">
                  {result.verdict === 'a' ? gameA.title : gameB.title}
                </p>
                <p className="max-w-md text-sm text-muted-foreground">
                  The bureau favors this case on the recorded figures below.
                </p>
              </>
            ) : (
              <>
                <StampBadge status="surveillance" label="Too close to call" />
                <p className="max-w-md text-sm text-muted-foreground">
                  Neither case holds a clear advantage on the recorded figures. Investigate both
                  dossiers.
                </p>
              </>
            )}
          </div>

          {/* Side-by-side panels */}
          <div className="grid gap-6 lg:grid-cols-2">
            <GamePanel slot="A" game={gameA} stats={statsA!} ratings={aRatings.data} />
            <GamePanel slot="B" game={gameB} stats={statsB!} ratings={bRatings.data} />
          </div>

          <ComparisonChart
            statsA={statsA!}
            statsB={statsB!}
            titleA={gameA.title}
            titleB={gameB.title}
          />

          {/* Factual advantage ledger */}
          <div className="overflow-hidden rounded-md border border-border bg-card">
            <div className="flex items-baseline justify-between border-b border-border px-4 py-3">
              <h3 className="font-display text-base font-semibold text-foreground">
                Advantage ledger
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Recorded figures
              </span>
            </div>
            <dl>
              {[
                {
                  label: 'Lower price now',
                  a: statsA!.currentPrice !== undefined ? formatPrice(statsA!.currentPrice) : '—',
                  b: statsB!.currentPrice !== undefined ? formatPrice(statsB!.currentPrice) : '—',
                  winner: result?.advantages.find((x) => x.key === 'price')?.winner,
                },
                {
                  label: 'Deeper discount',
                  a:
                    statsA!.savingsPercent !== undefined
                      ? formatSavings(statsA!.savingsPercent)
                      : '—',
                  b:
                    statsB!.savingsPercent !== undefined
                      ? formatSavings(statsB!.savingsPercent)
                      : '—',
                  winner: result?.advantages.find((x) => x.key === 'savings')?.winner,
                },
                {
                  label: 'Higher critic score',
                  a: formatMetacritic(statsA!.metacriticScore),
                  b: formatMetacritic(statsB!.metacriticScore),
                  winner: result?.advantages.find((x) => x.key === 'critic')?.winner,
                },
                {
                  label: 'Closer to all-time low',
                  a:
                    statsA!.currentPrice !== undefined && statsA!.historicalLow !== undefined
                      ? formatMoney(statsA!.currentPrice - statsA!.historicalLow)
                      : '—',
                  b:
                    statsB!.currentPrice !== undefined && statsB!.historicalLow !== undefined
                      ? formatMoney(statsB!.currentPrice - statsB!.historicalLow)
                      : '—',
                  winner: result?.advantages.find((x) => x.key === 'history')?.winner,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-3 items-center gap-2 border-b border-border/60 px-4 py-3 last:border-b-0"
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                    {row.label}
                  </dt>
                  <dd
                    className={cn(
                      'font-mono text-sm font-semibold',
                      row.winner === 'a' ? 'text-primary' : 'text-foreground',
                    )}
                  >
                    {row.a}
                  </dd>
                  <dd
                    className={cn(
                      'font-mono text-sm font-semibold text-right',
                      row.winner === 'b' ? 'text-secondary' : 'text-foreground',
                    )}
                  >
                    {row.b}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </div>
  )
}
