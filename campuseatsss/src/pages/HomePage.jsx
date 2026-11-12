import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useVendors } from '../hooks/useVendors.js'
import VendorCard from '../components/VendorCard.jsx'
import SpecialCard from '../components/SpecialCard.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function HomePage() {
  const { user } = useAuth()
  const { vendors, loading, error, reload } = useVendors()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  // Derived: every special item from every vendor, with its vendor.
  const specials = vendors.flatMap((vendor) =>
    vendor.menu.filter((item) => item.special).map((item) => ({ vendor, item })))

  return (
    <>
      {specials.length > 0 && (
        <section>
          <h2 className="section-title">
            {user ? `Today's special for ${user.displayName || user.email}` : "Today's specials"}
          </h2>
          <div className="vendor-grid">
            {user ? (
              specials.map(({ vendor, item }) => (
                <SpecialCard key={item.id} vendor={vendor} item={item} />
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

      <section>
        <h2 className="section-title">Choose a vendor</h2>
        <div className="vendor-grid">
          {vendors.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </div>
      </section>
    </>
  )
}

export default HomePage