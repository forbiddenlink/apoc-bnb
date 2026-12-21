// @vitest-environment node
import { describe, expect, test } from 'vitest'
import {
  DISCLOSURE_FEE_CAP,
  disclosureFee,
  doorCode,
  falloutForecast,
  hostReply,
  seedHash,
} from './parody'

describe('disclosureFee', () => {
  test('first look is free', () => {
    expect(disclosureFee(0)).toBe(0)
    expect(disclosureFee(1)).toBe(0)
  })

  test('charges 1 CAPS per extra look', () => {
    expect(disclosureFee(2)).toBe(1)
    expect(disclosureFee(4)).toBe(3)
  })

  test('stops at the cap', () => {
    expect(disclosureFee(500)).toBe(DISCLOSURE_FEE_CAP)
  })
})

describe('seeded picks', () => {
  test('seedHash is stable', () => {
    expect(seedHash('review-1')).toBe(seedHash('review-1'))
    expect(seedHash('review-1')).not.toBe(seedHash('review-2'))
  })

  test('hostReply is deterministic and depends on rating tier', () => {
    expect(hostReply('review-3', 3)).toBe(hostReply('review-3', 3))
    expect(hostReply('review-3', 5)).not.toBe(hostReply('review-3', 1))
  })

  test('doorCode gives four digits and the same riddle each time', () => {
    const a = doorCode('APOC-ABC123')
    expect(a.digits).toMatch(/^\d{4}$/)
    expect(doorCode('APOC-ABC123')).toEqual(a)
  })
})

describe('falloutForecast', () => {
  test('December is always Nuclear Winter', () => {
    const f = falloutForecast(new Date('2026-12-21T12:00:00Z'))
    expect(f.nuclearWinter).toBe(true)
    expect(f.label).toBe('Nuclear Winter')
  })

  test('other months pick a stable daily forecast', () => {
    const day = new Date('2026-06-03T12:00:00Z')
    expect(falloutForecast(day)).toEqual(falloutForecast(new Date('2026-06-03T20:00:00Z')))
    expect(falloutForecast(day).nuclearWinter).toBe(false)
  })
})
