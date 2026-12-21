'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'

const DAY_MS = 24 * 60 * 60 * 1000
/** Streak shown before this visitor's first raid. Suspiciously specific on purpose. */
const BASELINE_DAYS = 47

export function daysSinceIncident(lastIncidentAt: string | null, now: number): number {
  if (!lastIncidentAt) return BASELINE_DAYS
  const elapsed = now - new Date(lastIncidentAt).getTime()
  return Number.isFinite(elapsed) ? Math.max(0, Math.floor(elapsed / DAY_MS)) : BASELINE_DAYS
}

/**
 * "Days since last incident" board. Resets to 0 when this visitor's booking gets raided.
 */
export function IncidentCounter({ className = '' }: { className?: string }) {
  const lastIncidentAt = useAppStore((s) => s.lastIncidentAt)
  // The store rehydrates from localStorage on the client only; render the baseline until mounted.
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => setNow(Date.now()), [lastIncidentAt])

  const days = now === null ? BASELINE_DAYS : daysSinceIncident(lastIncidentAt, now)
  const reset = days === 0

  return (
    <div
      className={`inline-flex items-center gap-3 border border-current/30 px-4 py-2 ${className}`}
      aria-live="polite"
    >
      <span className="folio-label">Days since last incident</span>
      <span
        className={`min-w-[2ch] text-center font-mono text-2xl font-bold tabular-nums ${reset ? 'text-[var(--geiger)] motion-safe:animate-pulse' : ''}`}
      >
        {days}
      </span>
    </div>
  )
}
