import { RaidError } from '@/lib/raid'
import type { Booking, CreateBookingRequest } from '@/types'

export interface CreateBookingResponse {
  booking: Booking
}

export async function createBooking(request: CreateBookingRequest): Promise<CreateBookingResponse> {
  const response = await fetch('/api/bookings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    const error = await response.json()
    const message: string = error.error || `Failed to create booking: ${response.statusText}`
    if (error.raid) throw new RaidError(message, error.raid)
    throw new Error(message)
  }

  return response.json()
}
