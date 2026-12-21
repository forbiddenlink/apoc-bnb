import { NextResponse } from 'next/server'
import { z } from 'zod'
import { rollRaid } from '@/lib/raid'
import type { Booking } from '@/types'

const bookingRequestSchema = z.object({
  bunkerId: z.string().min(1),
  bunkerName: z.string().min(1),
  guests: z.number().int().min(1).max(500),
  nights: z.number().int().min(1).max(30),
  total: z.number().nonnegative(),
  currency: z.enum(['CAPS', 'BTC']),
})

export async function POST(request: Request) {
  let json: unknown
  try {
    json = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Transmission garbled: request body is not valid JSON.' },
      { status: 400 }
    )
  }

  const parsed = bookingRequestSchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Transmission rejected: booking details are invalid.' },
      { status: 400 }
    )
  }
  const body = parsed.data

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1500))

  // 10% of valid bookings get raided, so the UI can show its rollback path
  if (Math.random() < 0.1) {
    return NextResponse.json(
      {
        error: 'Booking failed: Raiders intercepted your transmission. Try again.',
        raid: rollRaid(),
      },
      { status: 503 }
    )
  }

  const booking: Booking = {
    id: crypto.randomUUID(),
    bunkerId: body.bunkerId,
    bunkerName: body.bunkerName,
    guests: body.guests,
    nights: body.nights,
    total: body.total,
    currency: body.currency,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
    confirmationNumber: `APOC-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
  }

  return NextResponse.json({ booking })
}
