import { useEffect, useState } from 'react'

// Accepts a Firestore Timestamp, a Date, milliseconds, or a "HH:MM" string (today).
function toMillis(target) {
  if (target == null) return null
  if (typeof target === 'number') return target
  if (typeof target === 'string') {
    const [h, m] = target.split(':').map(Number)
    const end = new Date()
    end.setHours(h, m, 0, 0)
    return end.getTime()
  }
  if (typeof target.toMillis === 'function') return target.toMillis() // Timestamp
  if (target instanceof Date) return target.getTime()
  return null
}

const pad = (n) => String(n).padStart(2, '0')

export function formatLeft(total) {
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

// Seconds left until `target`. Ticks every second; the interval is cleaned up.
export function useCountdown(target) {
  const endMs = toMillis(target)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (endMs === null || endMs <= Date.now()) return // nothing left to count
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= endMs) clearInterval(id)
    }, 1000)
    return () => clearInterval(id) // cleanup: unmount or a new end time
  }, [endMs])

  return endMs === null ? 0 : Math.max(0, Math.floor((endMs - now) / 1000))
}