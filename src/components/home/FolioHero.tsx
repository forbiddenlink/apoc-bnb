'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useBunkers } from '@/lib/hooks/useBunkers'
import { useAppStore } from '@/lib/store'
import { DosimeterPlate } from './DosimeterPlate'
import { FalloutForecast } from './FalloutForecast'

const RAD_OPTIONS = [0, 1, 2, 3, 5, 10]

export function FolioHero() {
  const router = useRouter()
  const { updateSearchFilters } = useAppStore()
  const { bunkers } = useBunkers()
  const [sector, setSector] = useState('')
  const [guests, setGuests] = useState(2)
  const [rad, setRad] = useState(2)

  const holding = bunkers.filter((b) => b.features.radLevel <= rad).length

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault()
    updateSearchFilters({ location: sector.trim(), guests, maxRadLevel: rad, radFree: rad === 0 })
    router.push('/search')
  }

  const field =
    'bg-[var(--bone)] border-b-[3px] border-[var(--soot)] px-2 py-0.5 text-[var(--soot)] font-semibold placeholder:text-[var(--ash)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--soot)]'

  return (
    <section id="reserve" className="relative">
      <div className="mx-auto w-full max-w-[80rem] px-5 pb-12 pt-24 md:px-10 md:pt-24">
        <FalloutForecast />
        <p className="folio-label mb-3 flex flex-wrap gap-x-4">
          <span className="placard-block">Sector intake</span>
          <span className="self-center">DEFCON 3: weekends filling up fast</span>
        </p>
        <h1 className="folio-display text-[clamp(3.25rem,8vw,6.5rem)]">
          The world
          <br />
          ended.
        </h1>
        <p className="folio-display mt-3 text-[clamp(1.25rem,3.2vw,2.5rem)]">
          <span className="placard-block">Your standards didn&apos;t.</span>
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-[22rem_1fr] md:items-stretch">
          <DosimeterPlate cap={rad} holding={holding} total={bunkers.length} />

          <form
            onSubmit={handleReserve}
            aria-label="Reserve a bunker"
            className="placard placard-concrete rivets flex flex-col justify-center p-6 pr-16 text-xl leading-[2.4] md:p-8 md:text-2xl md:leading-[2.3]"
          >
            <p className="folio-label mb-1 leading-normal">
              Form 1-A. Print legibly. Survivors only.
            </p>
            <p className="max-w-xl text-base leading-snug md:text-lg">
              Bunkers, vaults and hollowed-out mountains for the post-event elite, inspected,
              stamped and priced in bottle caps.
            </p>
            <div className="mt-2">
              I need a bunker in{' '}
              <input
                aria-label="Sector or region"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="any sector"
                className={`${field} w-44`}
              />{' '}
              for{' '}
              <input
                aria-label="Number of survivors"
                type="number"
                min={1}
                max={50}
                value={guests}
                onChange={(e) => setGuests(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
                className={`${field} w-16 text-center`}
              />{' '}
              survivors, no hotter than{' '}
              <span className="whitespace-nowrap">
                RAD{' '}
                <select
                  aria-label="Maximum RAD level"
                  value={rad}
                  onChange={(e) => setRad(Number(e.target.value))}
                  className={field}
                >
                  {RAD_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                .
              </span>{' '}
              <button
                type="submit"
                className="ml-1 inline-block min-h-11 bg-[var(--soot)] px-6 py-1 align-middle font-mono text-sm font-bold uppercase tracking-[0.14em] text-[var(--geiger)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--soot)]"
              >
                Reserve a bunker
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
