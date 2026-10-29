import { Link } from 'react-router'
import { useCountdown, formatLeft } from '../hooks/useCountdown.js'

// A special on the home page. The whole card links to its vendor page.
function SpecialCard({ vendor, item }) {
  const left = useCountdown(item.specialUntil || '21:00')
  const ended = left === 0

  return (
    <Link to={`/vendor/${vendor.id}`} className="card special-card">
      <p className="special-label">Daily special</p>
      <h3>{item.name}</h3>
      <p className="muted">{vendor.name}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
      <p className="special-timer">{ended ? 'Ended for today' : `Ends in ${formatLeft(left)}`}</p>
    </Link>
  )
}

export default SpecialCard