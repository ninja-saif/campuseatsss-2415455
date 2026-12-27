
import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import { useCart } from '../hooks/useCart.js'
import MenuList from '../components/MenuList.jsx'
import SpecialBanner from '../components/SpecialBanner.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function VendorPage() {
  const { id } = useParams()
  const { vendor, menu, loading, error, fromCache } = useVendor(id)
  const { addToCart } = useCart()

  // Attach vendor information to each menu item.
  // This allows orders to be separated by vendor.
  const items = useMemo(
    () =>
      menu.map((item) => ({
        ...item,
        vendorName: vendor?.name,
        vendorOwnerUid: vendor?.ownerUid ?? null,
      })),
    [menu, vendor],
  )

  if (loading) return <Loading />

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => window.location.reload()}
      />
    )
  }

  if (!vendor) {
    return (
      <p>
        Vendor not found. <Link to="/">Back to vendors</Link>
      </p>
    )
  }

  // Find the vendor's special item.
  const special = items.find(
    (item) => item.special && item.specialEndsAt
  )

  return (
    <section>
      <p>
        <Link to="/">← All vendors</Link>
      </p>

      <h2 className="section-title">{vendor.name}</h2>

      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>
      {special && <SpecialBanner key={special.id} item={special} onAdd={addToCart} fromCache={fromCache} />}
      <MenuList items={items} />
    </section>
  )
}

export default VendorPage