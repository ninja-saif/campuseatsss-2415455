import { useEffect, useState } from 'react'
import { subscribeToMenu } from '../services/vendors.js'

// Live menus for several vendors at once: { vendorId: [items] }.
// vendorKey is the vendor ids joined with "|" (an empty string means: listen to nothing).
export function useVendorMenus(vendorKey) {
  const [menus, setMenus] = useState({})

  useEffect(() => {
    const ids = vendorKey ? vendorKey.split('|') : []
    const stops = ids.map((id) =>
      subscribeToMenu(id, (items) => setMenus((prev) => ({ ...prev, [id]: items })), () => {}),
    )
    return () => stops.forEach((stop) => stop()) // one cleanup for every listener
  }, [vendorKey])

  return menus
}