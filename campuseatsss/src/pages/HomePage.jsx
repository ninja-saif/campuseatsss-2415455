import { useOnlineStatus } from '../hooks/useOnlineStatus.js'
import { Link, useSearchParams } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useVendors } from '../hooks/useVendors.js'
import { useVendorMenus } from '../hooks/useVendorMenus.js'
import VendorCard from '../components/VendorCard.jsx'
import SpecialCard from '../components/SpecialCard.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function HomePage() {
  const online = useOnlineStatus()
  const { user } = useAuth()
  const [params] = useSearchParams()
  const onlySpecial = params.get('special') === '1'
  const { vendors, loading, error, reload } = useVendors()
  // Menus are subcollections now, so listen to each vendor's menu (signed-in users only).
  const { menus, cacheById } = useVendorMenus(user ? vendors.map((v) => v.id).join('|') : '')

  if (loading) return <Loading />
  // Offline on the very first visit: nothing is cached yet
  if (!online && vendors.length === 0) {
    return <p className="muted">Connect once to download the menus.</p>
  }
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  // Derived: every special item from every vendor, with its vendor.
  const specials = vendors.flatMap((vendor) =>
    (menus[vendor.id] ?? [])
      .filter((item) => item.special && item.specialEndsAt)
      .map((item) => ({ vendor, item })))

  return (
    <>
      {(!user || specials.length > 0) && (
        <section>
          <h2 className="section-title">
            {user ? `Today's special for ${user.displayName || user.email}` : "Today's specials"}
          </h2>
          <div className="vendor-grid">
            {user ? (
              specials.map(({ vendor, item }) => (
                <SpecialCard key={item.id} vendor={vendor} item={item} fromCache={cacheById[vendor.id]} />
              ))
            ) : (
              <Link to="/login" state={{ from: '/' }} className="card special-card">
                <p className="special-label">Daily special</p>
                <p>Log in to see today's special</p>
              </Link>
            )}
          </div>
        </section>
      )}

      {onlySpecial ? (
        <>
          {user && specials.length === 0 && (
            <p className="muted">No special is running today.</p>
          )}
          <p><Link to="/">See all vendors</Link></p>
        </>
      ) : (
        <section>
          <h2 className="section-title">Choose a vendor</h2>
          <div className="vendor-grid">
            {vendors.map((vendor) => (
              <VendorCard key={vendor.id} vendor={vendor} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}

export default HomePage