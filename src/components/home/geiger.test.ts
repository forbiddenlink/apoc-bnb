import { describe, expect, it } from 'vitest'
import { geigerSteps, sectorCode } from './geiger'

describe('geigerSteps', () => {
  it('walks from 0 to the target in discrete ticks and ends exactly on it', () => {
    const s = geigerSteps(14.2, 8)
    expect(s).toHaveLength(8)
    expect(s[s.length - 1]).toBe(14.2)
    expect(new Set(s).size).toBe(s.length)
  })
  it('never overshoots a lower target', () => {
    expect(Math.max(...geigerSteps(2, 6))).toBeLessThanOrEqual(2)
  })
  it('returns the static reading for zero steps (reduced motion)', () => {
    expect(geigerSteps(14.2, 0)).toEqual([14.2])
  })
})

describe('sectorCode', () => {
  it('is stable and shaped like a placard code', () => {
    expect(sectorCode('bunker-1')).toBe(sectorCode('bunker-1'))
    expect(sectorCode('bunker-1')).toMatch(/^[A-Z]\d{1,2}$/)
  })
  it('differs across the first listings', () => {
    const codes = new Set(['bunker-1', 'bunker-2', 'bunker-3', 'bunker-4'].map(sectorCode))
    expect(codes.size).toBe(4)
  })
})
