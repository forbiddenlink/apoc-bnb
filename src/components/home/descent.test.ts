import { describe, expect, it } from 'vitest'
import { needleAngle, SURFACE_READING } from './descent'

describe('dial geometry', () => {
  it('maps zero to the left end of the dial and max to the right', () => {
    expect(needleAngle(0)).toBe(-80)
    expect(needleAngle(16)).toBe(80)
  })
  it('puts the surface reading near the right end', () => {
    expect(needleAngle(SURFACE_READING)).toBeGreaterThan(60)
  })
})
