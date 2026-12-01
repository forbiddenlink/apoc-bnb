import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(__dirname, 'globals.css'), 'utf8')

function token(name: string): string {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!m) throw new Error(`token --${name} not found as a 6-digit hex`)
  return m[1]
}

function lum(hex: string): number {
  const c = [1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

function ratio(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

// Text pairs that actually ship. Each must reach 4.5:1 (WCAG AA, normal text).
const PAIRS: [string, string, string][] = [
  ['ink on hazard yellow', 'soot', 'vellum'],
  ['ink on concrete', 'soot', 'bone'],
  ['muted ink on hazard yellow', 'ash', 'vellum'],
  ['muted ink on concrete', 'ash', 'bone'],
  ['alert ink on hazard yellow', 'oxide', 'vellum'],
  ['alert ink on concrete', 'oxide', 'bone'],
  ['yellow on black (inverted plates)', 'geiger', 'soot'],
  ['white on safe green fill', 'white', 'safe'],
  ['white on alert red fill', 'white', 'alert'],
]

describe('placard palette contrast', () => {
  for (const [label, fg, bg] of PAIRS) {
    it(`${label} is at least 4.5:1`, () => {
      const f = fg === 'white' ? '#ffffff' : token(fg)
      expect(ratio(f, token(bg))).toBeGreaterThanOrEqual(4.5)
    })
  }
})
