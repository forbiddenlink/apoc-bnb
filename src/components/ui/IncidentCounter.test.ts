import { describe, expect, it } from 'vitest'
import { daysSinceIncident } from './IncidentCounter'

const DAY = 24 * 60 * 60 * 1000

describe('daysSinceIncident', () => {
  it('shows the baseline streak before any raid', () => {
    expect(daysSinceIncident(null, Date.now())).toBe(47)
  })

  it('resets to 0 on the day of a raid', () => {
    const now = Date.now()
    expect(daysSinceIncident(new Date(now - 1000).toISOString(), now)).toBe(0)
  })

  it('counts whole days since the raid', () => {
    const now = Date.now()
    expect(daysSinceIncident(new Date(now - 3 * DAY - 1000).toISOString(), now)).toBe(3)
  })
})
