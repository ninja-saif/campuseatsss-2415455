import {
  collection, doc, onSnapshot, query, where, serverTimestamp, writeBatch,
  updateDoc, deleteDoc,
} from 'firebase/firestore'
import { db } from '../firebase.js'

export const STATUSES = ['Received', 'Preparing', 'Ready', 'Collected']

// One order per vendor in the cart, all in a single batch.
// Returns the commit promise (not awaited): offline, it only resolves after
// reconnecting, so the page decides whether to wait.
export function placeOrders(user, cart, details) {
  const byVendor = new Map()
  for (const line of cart) {
    const lines = byVendor.get(line.item.vendorId) ?? []
    byVendor.set(line.item.vendorId, [...lines, line])
  }
  const batch = writeBatch(db)
  for (const [vendorId, lines] of byVendor) {
    const ref = doc(collection(db, 'orders')) // new document, auto id
    batch.set(ref, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,
      vendorId,
      vendorName: lines[0].item.vendorName,
      vendorOwnerUid: lines[0].item.vendorOwnerUid ?? null, // so the vendor can query their orders
      items: lines.map(({ item, qty }) => ({ itemId: item.id, name: item.name, price: item.price, qty })),
      total: lines.reduce((sum, { item, qty }) => sum + item.price * qty, 0),
      status: 'Received',
      createdAt: serverTimestamp(),
    })
  }
  return batch.commit()
}

// newest first; sorted here because where() + orderBy() on another field needs an index
function newestFirst(orders) {
  return orders.sort(
    (a, b) => (b.createdAt?.toMillis?.() ?? Date.now()) - (a.createdAt?.toMillis?.() ?? Date.now()),
  )
}

function mapDocs(snapshot) {
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    pending: d.metadata.hasPendingWrites, // still queued on this phone?
  }))
}

// onData(orders, fromCache): fromCache = this copy is from the last visit.
export function subscribeToMyOrders(uid, onData, onError) {
  const q = query(collection(db, 'orders'), where('studentUid', '==', uid))
  return onSnapshot(
    q,
    { includeMetadataChanges: true }, // run again when a queued write reaches the server
    (snapshot) => onData(newestFirst(mapDocs(snapshot)), snapshot.metadata.fromCache),
    onError,
  )
}

export function subscribeToVendorOrders(ownerUid, onData, onError) {
  const q = query(collection(db, 'orders'), where('vendorOwnerUid', '==', ownerUid))
  return onSnapshot(q, (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data() }))), onError)
}

export const updateOrderStatus = (orderId, status) => updateDoc(doc(db, 'orders', orderId), { status })

// Update: change ONE field. The other fields of the order stay as they are.
export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, 'orders', orderId), { pickupTime })
}

// Delete: remove the whole document.
export function cancelOrder(orderId) {
  return deleteDoc(doc(db, 'orders', orderId))
}