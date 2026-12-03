import { useState } from 'react'
import { Input } from '@/components/ui/input'

interface TargetPriceInputProps {
  value: number | undefined
  onCommit: (value: number | undefined) => void
  ariaLabel: string
}

/**
 * A dollar-amount field for a price target. Commits on blur or Enter, clears
 * when emptied, and reverts on non-numeric input so the stored value never
 * holds a partial keystroke.
 */
export function TargetPriceInput({ value, onCommit, ariaLabel }: TargetPriceInputProps) {
  const [draft, setDraft] = useState(value === undefined ? '' : String(value))

  const commit = () => {
    const trimmed = draft.trim()
    if (trimmed === '') {
      onCommit(undefined)
      return
    }
    const parsed = Number(trimmed)
    if (Number.isFinite(parsed) && parsed >= 0) {
      onCommit(parsed)
    } else {
      setDraft(value === undefined ? '' : String(value))
    }
  }

  return (
    <label className="relative inline-flex items-center">
      <span
        aria-hidden
        className="pointer-events-none absolute left-2.5 font-mono text-xs text-muted-foreground"
      >
        $
      </span>
      <Input
        type="number"
        min="0"
        step="0.01"
        inputMode="decimal"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
        aria-label={ariaLabel}
        className="h-8 w-24 pl-6 text-xs"
      />
    </label>
  )
}
