import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { secondsLeft, formatLeft, describeLeft, toMillis } from '../features.js'

// Personal feature (5): daily special with countdown. A fixed "now" makes the tests repeatable.
const NOW = new Date('2026-12-08T12:00:00').getTime()

describe('daily special countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })
  afterEach(() => vi.useRealTimers())

  it('shows 2 h 5 min when the special ends in 2 hours 5 minutes', () => {
    const endsAt = NOW + (2 * 60 + 5) * 60 * 1000
    expect(describeLeft(secondsLeft(endsAt))).toBe('2 h 5 min')
    expect(formatLeft(secondsLeft(endsAt))).toBe('02:05:00')
  })

  it('shows "under 1 min" in the last minute', () => {
    expect(describeLeft(secondsLeft(NOW + 45 * 1000))).toBe('under 1 min')
  })

  it('shows "ended" when the end time has passed (edge case)', () => {
    expect(describeLeft(secondsLeft(NOW - 1000))).toBe('ended')
    expect(secondsLeft(NOW - 1000)).toBe(0) // never negative
    expect(describeLeft(secondsLeft(NOW))).toBe('ended') // exactly at the end
  })

  it('reads a Firestore Timestamp (anything with toMillis) and a missing value', () => {
    const timestamp = { toMillis: () => NOW + 90 * 1000 }
    expect(secondsLeft(timestamp)).toBe(90)
    expect(toMillis(null)).toBeNull()
    expect(secondsLeft(undefined)).toBe(0)
  })
})