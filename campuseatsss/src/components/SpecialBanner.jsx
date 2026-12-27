import { Link, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useCountdown, formatLeft } from '../hooks/useCountdown.js'

// The live part only exists for signed-in users, so no timer runs for guests.
function LiveSpecial({ item, name, onAdd, fromCache }) {
  const left = useCountdown(item.specialEndsAt)
  const ended = left <= 0

  return (
    <div className="card special-countdown">
      {item.imageUrl && (
        <img
          className="special-image"
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
        />
      )}

      <div>
        <p className="special-label">Today's special for {name}</p>

        <p className="special-name">
          {item.name}{' '}
          <span className="muted">
            RM {item.price.toFixed(2)}
          </span>
        </p>

        <div className="special-timer">
          {fromCache && (
            <p className="cache-note">
              Saved copy: this special may have changed.
            </p>
          )}

          {ended
            ? "Today's special has ended"
            : `Ends in ${formatLeft(left)}`}
        </div>
      </div>

      <button
        type="button"
        className="btn"
        disabled={ended}
        onClick={() => onAdd(item)}
      >
        Add to cart
      </button>
    </div>
  )
}

function SpecialBanner({ item, onAdd, fromCache }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return (
      <Link
        to="/login"
        state={{ from: location.pathname }}
        className="card special-countdown"
      >
        <div>
          <p className="special-label">Daily special</p>
          <p className="special-name">
            Log in to see today's special
          </p>
        </div>
      </Link>
    )
  }

  return (
    <LiveSpecial
      item={item}
      name={user.displayName || user.email}
      onAdd={onAdd}
      fromCache={fromCache}
    />
  )
}

export default SpecialBanner
