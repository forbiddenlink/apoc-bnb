import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from './store'
import type { Booking } from '@/types'

function booking(id: string, status: Booking['status']): Booking {
  return {
    id,
    bunkerId: '1',
    bunkerName: 'Test Bunker',
    guests: 2,
    nights: 1,
    total: 100,
    currency: 'CAPS',
    status,
    createdAt: new Date(0).toISOString(),
    confirmationNumber: 'APOC-TEST',
  }
}

describe('useAppStore persistence', () => {
  beforeEach(() => {
    useAppStore.setState({ bookings: [], achievements: [], lastIncidentAt: null })
  })

  it('never persists optimistic pending bookings', () => {
    useAppStore.setState({ bookings: [booking('a', 'pending'), booking('b', 'confirmed'), booking('c', 'cancelled')] })
    const partialize = useAppStore.persist.getOptions().partialize
    const persisted = partialize?.(useAppStore.getState()) as { bookings: Booking[] }
    expect(persisted.bookings.map((b) => b.id)).toEqual(['b', 'c'])
  })

  it('unlocks an achievement only once', () => {
    expect(useAppStore.getState().unlockAchievement('raided')).toBe(true)
    expect(useAppStore.getState().unlockAchievement('raided')).toBe(false)
    expect(useAppStore.getState().achievements).toEqual(['raided'])
  })

  it('records the time of the last incident', () => {
    useAppStore.getState().reportIncident()
    expect(useAppStore.getState().lastIncidentAt).not.toBeNull()
  })
})
