// Personal feature (5): daily special with countdown.
// Pure functions: no React, no Firebase. That makes them easy to test.

// Accepts a Firestore Timestamp, a Date, milliseconds, or a "HH:MM" string (today).
export function toMillis(target) {
  if (target == null) return null
  if (typeof target === 'number') return target
  if (typeof target === 'string') {
    const [h, m] = target.split(':').map(Number)
    const end = new Date()
    end.setHours(h, m, 0, 0)
    return end.getTime()
  }
  if (typeof target.toMillis === 'function') return target.toMillis() // Firestore Timestamp
  if (target instanceof Date) return target.getTime()
  return null
}

// Whole seconds left until `target` (never below 0).
export function secondsLeft(target, now = Date.now()) {
  const end = toMillis(target)
  if (end === null) return 0
  return Math.max(0, Math.floor((end - now) / 1000))
}

const pad = (n) => String(n).padStart(2, '0')

// 7500 -> "02:05:00" (the ticking timer on the banner)
export function formatLeft(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

// 7500 -> "2 h 5 min", 45 -> "under 1 min", 0 -> "ended" (the short text on the dashboard)
export function describeLeft(totalSeconds) {
  if (totalSeconds <= 0) return 'ended'
  if (totalSeconds < 60) return 'under 1 min'
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  return h > 0 ? `${h} h ${m} min` : `${m} min`
}