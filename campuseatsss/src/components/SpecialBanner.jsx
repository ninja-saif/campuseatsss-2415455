import { useEffect, useState } from 'react'

function secondsUntil(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const end = new Date()
  end.setHours(h, m, 0, 0)
  return Math.max(0, Math.floor((end.getTime() - Date.now()) / 1000))
}

const pad = (n) => String(n).padStart(2, '0')

function formatLeft(total) {
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

function SpecialBanner({ item, onAdd }) {
  const until = item.specialUntil || '21:00'
  const [left, setLeft] = useState(() => secondsUntil(until))

  useEffect(() => {
    const id = setInterval(() => {
      const next = secondsUntil(until)
      setLeft(next)
      if (next === 0) clearInterval(id)
    }, 1000)
    return () => clearInterval(id)
  }, [until])

  const ended = left === 0

  return (
    <div className="card special-countdown">
      <div>
        <p className="special-label">Daily special</p>
        <p className="special-name">{item.name} <span className="muted">RM {item.price.toFixed(2)}</span></p>
        <p className="special-timer">
          {ended ? "Today's special has ended" : `Ends in ${formatLeft(left)}`}
        </p>
      </div>
      <button type="button" className="btn" disabled={ended} onClick={() => onAdd(item)}>
        Add to cart
      </button>
    </div>
  )
}

export default SpecialBanner