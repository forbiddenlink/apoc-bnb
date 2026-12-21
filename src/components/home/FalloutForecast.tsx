'use client'

import { useSyncExternalStore } from 'react'

import { type FalloutForecast as Forecast, falloutForecast } from '@/lib/parody'

const ASH_FLAKES = 18

const noopSubscribe = () => () => {}
/** Today's date as a string: stable within a day, so it is a valid snapshot. */
const today = (): string => new Date().toDateString()
const serverToday = (): null => null

/** December is always Nuclear Winter, the longest copy, so it sizes the slot for every day. */
const SIZER: Forecast = falloutForecast(new Date(2000, 11, 1))

const moodLabel = (priceMood: number): string =>
  priceMood > 0 ? `Rates +${priceMood}%` : priceMood < 0 ? `Rates ${priceMood}%` : 'Rates holding'

const LINE_CLASS = 'folio-label flex flex-wrap items-center gap-x-3 gap-y-1 [grid-area:stack]'

function ForecastLine({ forecast }: { forecast: Forecast }) {
  return (
    <>
      <span className="placard-block">Fallout forecast</span>
      <span className="font-bold">{forecast.label}</span>
      <span>{forecast.advice}</span>
      <span className="text-[var(--oxide)]">{moodLabel(forecast.priceMood)}</span>
    </>
  )
}

/**
 * Today's fallout forecast. The date comes from the viewer's clock, so the server cannot render it.
 * An invisible sizer holds the slot open on the server so the hero does not jump when it fills in.
 */
export function FalloutForecast() {
  const day = useSyncExternalStore(noopSubscribe, today, serverToday)
  const forecast: Forecast | null = day ? falloutForecast(new Date(day)) : null

  return (
    <>
      {forecast?.nuclearWinter && (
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
      <div className="mb-4 grid [grid-template-areas:'stack']">
        <p aria-hidden="true" className={`${LINE_CLASS} invisible`}>
          <ForecastLine forecast={SIZER} />
        </p>
        <p className={LINE_CLASS} role="status">
          {forecast && <ForecastLine forecast={forecast} />}
        </p>
      </div>
    </>
  )
}
