import { useEffect, useState } from 'react'
import { toMillis, secondsLeft, formatLeft } from '../features.js'

export { formatLeft } // other files still import it from here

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

  return secondsLeft(endMs, now)
}