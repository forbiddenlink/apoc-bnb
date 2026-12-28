import { render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { Review } from '@/types'
import { ReviewCard } from './ReviewCard'

afterEach(() => vi.unstubAllEnvs())

it('shows the same month in every time zone', () => {
  vi.stubEnv('TZ', 'America/New_York')
  const review = { id: 'r1', userName: 'Max', rating: 5, comment: 'Dry.', date: '2025-12-01' } as Review
  render(<ReviewCard review={review} />)
  expect(screen.queryByText(/December 2025/)).not.toBeNull()
})
