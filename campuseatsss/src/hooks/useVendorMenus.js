import { useEffect, useState } from 'react'
import { subscribeToMenu } from '../services/vendors.js'

// Live menus for several vendors at once: { vendorId: [items] }.
// cacheById tells which vendor's menu is only a saved copy: { vendorId: true/false }.
// vendorKey is the vendor ids joined with "|" (an empty string means: listen to nothing).
export function useVendorMenus(vendorKey) {
  const [menus, setMenus] = useState({})
  const [cacheById, setCacheById] = useState({})

  useEffect(() => {
    const ids = vendorKey ? vendorKey.split('|') : []
    const stops = ids.map((id) =>
      subscribeToMenu(
        id,
        (items, cached) => {
          setMenus((prev) => ({ ...prev, [id]: items }))
          setCacheById((prev) => ({ ...prev, [id]: cached }))
        },
        () => {},
      ),
    )
    return () => stops.forEach((stop) => stop()) // one cleanup for every listener
  }, [vendorKey])

  return { menus, cacheById }
}