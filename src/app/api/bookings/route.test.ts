// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './route'

const validBody = {
  bunkerId: '1',
  bunkerName: 'Test Bunker',
  guests: 2,
  nights: 3,
  total: 450,
  currency: 'CAPS',
}

function post(body: string): Request {
  return new Request('http://localhost/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  })
}

async function settle(promise: Promise<Response>): Promise<Response> {
  await vi.advanceTimersByTimeAsync(1500)
  return promise
}

describe('POST /api/bookings', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('rejects malformed JSON with 400', async () => {
    const res = await POST(post('{not json'))
    expect(res.status).toBe(400)
  })

  it('rejects an invalid booking with 400', async () => {
    const res = await POST(post(JSON.stringify({ ...validBody, guests: 0, currency: 'GOLD' })))
    expect(res.status).toBe(400)
  })

  it('returns a raid report with 503 when the transmission is intercepted', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.05)
    const res = await settle(POST(post(JSON.stringify(validBody))))
    expect(res.status).toBe(503)
    const json = await res.json()
    expect(json.raid.raider).toEqual(expect.any(String))
    expect(json.raid.lootLost).toBeGreaterThanOrEqual(10)
  })

  it('confirms a valid booking', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const res = await settle(POST(post(JSON.stringify(validBody))))
    expect(res.status).toBe(200)
    const { booking } = await res.json()
    expect(booking).toMatchObject({ bunkerId: '1', status: 'confirmed', total: 450 })
    expect(booking.confirmationNumber).toMatch(/^APOC-[A-Z0-9]+$/)
  })
})
