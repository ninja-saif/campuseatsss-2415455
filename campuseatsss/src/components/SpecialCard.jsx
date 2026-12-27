import { Link } from 'react-router'
import { useCountdown, formatLeft } from '../hooks/useCountdown.js'

// Home page card for one special. The countdown reads specialEndsAt from Firestore.
// fromCache = the data is the saved copy from the last visit, so it may be out of date.
function SpecialCard({ vendor, item, fromCache }) {
  const left = useCountdown(item.specialEndsAt)

  return (
    <Link to={`/vendor/${vendor.id}`} className="card special-card">
      {item.imageUrl && (
        <img className="special-image" src={item.imageUrl} alt={item.name} loading="lazy" />
      )}
      <p className="special-label">Daily special</p>
      <h3>{item.name}</h3>
      <p className="muted">{vendor.name}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
      <p>{left === 0 ? 'Ended for today' : `Ends in ${formatLeft(left)}`}</p>
      {fromCache && <p className="cache-note">Saved copy: this special may have changed.</p>}
    </Link>
  )
}

export default SpecialCard