import { collection, doc, onSnapshot, writeBatch, Timestamp } from 'firebase/firestore'
import { db } from '../firebase.js'

// Every subscribe function returns an unsubscribe function for useEffect cleanup.
export function subscribeToVendors(onData, onError) {
  return onSnapshot(
    collection(db, 'vendors'),
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}

// Menus are a subcollection: vendors/{vendorId}/menu/{itemId}
export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'),
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
    onError,
  )
}

// Personal feature: "21:00" in vendors.json becomes a real Timestamp (today at that
// time, or tomorrow if it has already passed) so the countdown can read it from Firestore.
function specialEndsAt(hhmm = '21:00') {
  const [h, m] = hhmm.split(':').map(Number)
  const end = new Date()
  end.setHours(h, m, 0, 0)
  if (end.getTime() <= Date.now()) end.setDate(end.getDate() + 1)
  return Timestamp.fromDate(end)
}

// One-off: copy public/api/vendors.json into Firestore. A batch writes all or nothing.
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, 'vendors', id), vendor)
    for (const { id: itemId, specialUntil, ...item } of menu) {
      const data = item.special ? { ...item, specialEndsAt: specialEndsAt(specialUntil) } : item
      batch.set(doc(db, 'vendors', id, 'menu', itemId), data)
    }
  }
  await batch.commit()
}