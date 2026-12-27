import { useEffect, useState } from 'react'
import { subscribeToVendor, subscribeToMenu } from '../services/vendors.js'

// One vendor plus its menu, both live. Two listeners, so two cleanups.
// fromCache = the menu is a saved copy from the last visit.
export function useVendor(vendorId) {
  const [vendor, setVendor] = useState(undefined) // undefined = loading, null = not found
  const [menu, setMenu] = useState([])
  const [fromCache, setFromCache] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const stopVendor = subscribeToVendor(vendorId, setVendor, (err) => setError(err.message))
    const stopMenu = subscribeToMenu(
      vendorId,
      (items, cached) => { setMenu(items); setFromCache(Boolean(cached)) },
      (err) => setError(err.message),
    )
    return () => {
      stopVendor()
      stopMenu()
    }
  }, [vendorId])

  return { vendor, menu, fromCache, loading: vendor === undefined && !error, error }
}