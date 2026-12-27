import {
  collection, doc, onSnapshot, query, where, addDoc, setDoc, updateDoc,
  deleteDoc, writeBatch, serverTimestamp, Timestamp,
} from 'firebase/firestore'
import { db } from '../firebase.js'

const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }))

// Students only see approved stalls (and the rules only allow that query).
export function subscribeToVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', true))
  return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}

export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
  return onSnapshot(q, (s) => onData(list(s)[0] ?? null), onError)
}

export function subscribeToPendingVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', false))
  return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, 'vendors'), {
    name, location, openHours, isOpen: false,
    approved: false, ownerUid: user.uid, createdAt: serverTimestamp(),
  })
}

// Approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'vendors', vendor.id), { approved: true })
  batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
  await batch.commit()
}

export const setVendorOpen = (vendorId, isOpen) => updateDoc(doc(db, 'vendors', vendorId), { isOpen })

export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
  await setDoc(ref, { ...item, photoUrl: item.photoUrl || null, available: true })
}
export const setItemAvailable = (vendorId, itemId, available) =>
  updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available })
export const deleteMenuItem = (vendorId, itemId) =>
  deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))

// Personal feature: "21:00" becomes a real Timestamp (today at that time, or tomorrow
// if it has already passed) so the countdown can read it from Firestore.
export function specialEndsAt(hhmm = '21:00') {
  const [h, m] = hhmm.split(':').map(Number)
  const end = new Date()
  end.setHours(h, m, 0, 0)
  if (end.getTime() <= Date.now()) end.setDate(end.getDate() + 1)
  return Timestamp.fromDate(end)
}

// Personal feature (Week 7): the vendor picks today's special and when it ends.
// One special per stall, so the old one is switched off in the same batch.
export async function setTodaysSpecial(vendorId, menu, itemId, hhmm) {
  const batch = writeBatch(db)
  for (const item of menu) {
    const ref = doc(db, 'vendors', vendorId, 'menu', item.id)
    if (item.id === itemId) batch.update(ref, { special: true, specialEndsAt: specialEndsAt(hhmm) })
    else if (item.special) batch.update(ref, { special: false, specialEndsAt: null })
  }
  await batch.commit()
}

export const clearSpecial = (vendorId, itemId) =>
  updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { special: false, specialEndsAt: null })

// One-off: copy public/api/vendors.json into Firestore. A batch writes all or nothing.
// Seeded shops are approved demo shops with no owner (set ownerUid in the console).
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, 'vendors', id), { ...vendor, approved: true, ownerUid: null })
    for (const { id: itemId, specialUntil, ...item } of menu) {
      const data = item.special ? { ...item, specialEndsAt: specialEndsAt(specialUntil) } : item
      batch.set(doc(db, 'vendors', id, 'menu', itemId), data)
    }
  }
  await batch.commit()
}

// Menus are a subcollection: vendors/{vendorId}/menu/{itemId}
// onData(items, fromCache): fromCache = this copy is from the last visit.
export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'),
    { includeMetadataChanges: true }, // run again when live data replaces the saved copy
    (snapshot) =>
      onData(
        snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() })),
        snapshot.metadata.fromCache,
      ),
    onError,
  )
}