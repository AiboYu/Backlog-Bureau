import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  label: string
  value: ReactNode
  hint?: string
  tone?: 'default' | 'primary' | 'secondary' | 'destructive'
}

const toneClasses: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'text-foreground',
  primary: 'text-primary',
  secondary: 'text-secondary',
  destructive: 'text-destructive',
}

/** A single ledger-style statistic in the dossier header. */
export function StatCard({ label, value, hint, tone = 'default' }: StatCardProps) {
  return (
    <div className="rounded-md border border-border bg-card px-4 py-3">
      <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </dt>
      <dd className={cn('mt-1.5 font-display text-xl font-semibold', toneClasses[tone])}>
        {value}
      </dd>
      {hint ? (
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground/70">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
