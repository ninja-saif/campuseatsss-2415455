import { useVendors } from '../hooks/useVendors.js'
import VendorCard from '../components/VendorCard.jsx'
import SpecialCard from '../components/SpecialCard.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function HomePage() {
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
          <h2 className="section-title">Today's specials</h2>
          <div className="vendor-grid">
            {specials.map(({ vendor, item }) => (
              <SpecialCard key={item.id} vendor={vendor} item={item} />
            ))}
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