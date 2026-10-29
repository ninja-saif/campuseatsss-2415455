import { useEffect, useState } from 'react'

function secondsUntil(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const end = new Date()
  end.setHours(h, m, 0, 0)
  return Math.max(0, Math.floor((end.getTime() - Date.now()) / 1000))
}

const pad = (n) => String(n).padStart(2, '0')

export function formatLeft(total) {
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

// Seconds left until today's HH:MM, updated every second. Stops at 0.
export function useCountdown(hhmm) {
  const [left, setLeft] = useState(() => secondsUntil(hhmm))

  useEffect(() => {
    const id = setInterval(() => {
      const next = secondsUntil(hhmm)
      setLeft(next)
      if (next === 0) clearInterval(id)
    }, 1000)
    return () => clearInterval(id) // cleanup on unmount or when hhmm changes
  }, [hhmm])

  return left
}