/**
 * Geiger-style stepped sweep: the needle jumps between discrete readings
 * instead of easing. Pass 0 steps (reduced motion) to get the static reading.
 */
export function geigerSteps(target: number, steps: number): number[] {
  if (steps <= 0) return [target]
  const out: number[] = []
  for (let i = 1; i <= steps; i++) {
    out.push(i === steps ? target : Math.round(((target * i) / steps) * 10) / 10)
  }
  return out
}

const LETTERS = 'ABCDEFGHJKLMNPRSTZ'

/** Stable placard sector code (A1, Z4) from a listing id. Decorative, not a real zone. */
export function sectorCode(id: string): string {
  let h = 0
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const n = Number.parseInt(id.replace(/\D+/g, ''), 10)
  const num = Number.isFinite(n) ? n : h
  return `${LETTERS[(num * 7 + h) % LETTERS.length]}${(num % 9) + 1}`
}
