'use client'

import { useEffect, useRef, useState } from 'react'

import { DIAL_MAX, needleAngle, SURFACE_READING } from './descent'
import { geigerSteps } from './geiger'

const TICKS = Array.from({ length: 17 }, (_, i) => i)
const polar = (value: number, r: number) => {
  const a = ((-80 + (value / DIAL_MAX) * 160) * Math.PI) / 180
  return { x: 200 + r * Math.sin(a), y: 210 - r * Math.cos(a) }
}

/**
 * The stamped dosimeter plate. The needle shows the RAD cap chosen in the form
 * and ticks to it in Geiger steps; the black marker is the parody surface reading.
 * Under prefers-reduced-motion it jumps straight to the static reading.
 */
export function DosimeterPlate({
  cap,
  holding,
  total,
}: {
  cap: number
  holding: number
  total: number
}) {
  const [shown, setShown] = useState(0)
  const shownRef = useRef(0)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const from = shownRef.current
    const path = geigerSteps(cap - from, reduce ? 0 : 7).map(
      (d) => Math.round((from + d) * 10) / 10
    )
    const timers = path.map((v, i) =>
      window.setTimeout(
        () => {
          shownRef.current = v
          setShown(v)
        },
        reduce ? 0 : 90 * (i + 1)
      )
    )
    return () => timers.forEach(window.clearTimeout)
  }, [cap])

  const surface = polar(SURFACE_READING, 168)
  return (
    <figure
      className="placard rivets m-0 flex flex-col justify-between p-5"
      aria-label={`Dosimeter plate. RAD cap ${cap}. Surface reading ${SURFACE_READING} millisieverts per hour (parody units).`}
    >
      <svg viewBox="0 0 400 240" className="w-full" aria-hidden="true">
        <path d="M 30 210 A 170 170 0 0 1 370 210" fill="none" stroke="#0b0b0b" strokeWidth="3" />
        {TICKS.map((t) => {
          const long = t % 4 === 0
          const p1 = polar(t, 150)
          const p2 = polar(t, long ? 124 : 136)
          return (
            <line
              key={t}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke="#0b0b0b"
              strokeWidth={long ? 4 : 2}
            />
          )
        })}
        {[0, 4, 8, 12, 16].map((t) => {
          const p = polar(t, 184)
          return (
            <text
              key={t}
              x={p.x}
              y={p.y + 4}
              fontSize="14"
              fontWeight="700"
              textAnchor="middle"
              fill="#0b0b0b"
              fontFamily="var(--font-plex-mono), monospace"
            >
              {t}
            </text>
          )
        })}
        <polygon
          points={`${surface.x},${surface.y} ${surface.x - 7},${surface.y - 13} ${surface.x + 7},${surface.y - 13}`}
          fill="#0b0b0b"
          transform={`rotate(${needleAngle(SURFACE_READING)} ${surface.x} ${surface.y})`}
        />
        <g
          className="geiger-needle"
          style={{ transform: `rotate(${needleAngle(shown)}deg)`, transformOrigin: '200px 210px' }}
        >
          <line
            x1="200"
            y1="214"
            x2="200"
            y2="70"
            stroke="#0b0b0b"
            strokeWidth="6"
            strokeLinecap="butt"
          />
        </g>
        <circle cx="200" cy="210" r="13" fill="#0b0b0b" />
        <line x1="20" y1="214" x2="380" y2="214" stroke="#0b0b0b" strokeWidth="3" />
      </svg>
      <figcaption className="mt-2 border-t-2 border-[var(--soot)] pt-3 font-mono">
        <span className="folio-label block">Surface {SURFACE_READING} mSv/h (parody units)</span>
        <span className="mt-1 flex items-baseline justify-between gap-3">
          <span className="whitespace-nowrap text-3xl font-bold tabular-nums" aria-live="off">
            RAD {shown.toFixed(1)}
          </span>
          <span className="folio-label text-right">
            {holding} of {total} listings hold
          </span>
        </span>
      </figcaption>
    </figure>
  )
}
