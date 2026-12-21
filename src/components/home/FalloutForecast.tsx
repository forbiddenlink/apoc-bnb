'use client'

import { useSyncExternalStore } from 'react'

import { type FalloutForecast as Forecast, falloutForecast } from '@/lib/parody'

const ASH_FLAKES = 18

const noopSubscribe = () => () => {}
/** Today's date as a string: stable within a day, so it is a valid snapshot. */
const today = (): string => new Date().toDateString()
const serverToday = (): null => null

/** Today's fallout forecast. Server render shows nothing, so the date matches the viewer's clock. */
export function FalloutForecast() {
  const day = useSyncExternalStore(noopSubscribe, today, serverToday)
  const forecast: Forecast | null = day ? falloutForecast(new Date(day)) : null

  if (!forecast) return null

  const mood =
    forecast.priceMood > 0
      ? `Rates +${forecast.priceMood}%`
      : forecast.priceMood < 0
        ? `Rates ${forecast.priceMood}%`
        : 'Rates holding'

  return (
    <>
      {forecast.nuclearWinter && (
        <div
          aria-hidden="true"
          className="ash-fall pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          {Array.from({ length: ASH_FLAKES }, (_, i) => (
            <span
              key={i}
              style={{
                left: `${(i * 37) % 100}%`,
                animationDelay: `${(i * 1.3) % 9}s`,
                animationDuration: `${9 + (i % 5) * 2}s`,
              }}
            />
          ))}
        </div>
      )}
      <p className="folio-label mb-4 flex flex-wrap items-center gap-x-3 gap-y-1" role="status">
        <span className="placard-block">Fallout forecast</span>
        <span className="font-bold">{forecast.label}</span>
        <span>{forecast.advice}</span>
        <span className="text-[var(--oxide)]">{mood}</span>
      </p>
    </>
  )
}
