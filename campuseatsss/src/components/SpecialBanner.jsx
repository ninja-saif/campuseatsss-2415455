import { useCountdown, formatLeft } from '../hooks/useCountdown.js'

// Daily special with a live countdown (shown on the vendor page).
function SpecialBanner({ item, onAdd }) {
  const left = useCountdown(item.specialUntil || '21:00')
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