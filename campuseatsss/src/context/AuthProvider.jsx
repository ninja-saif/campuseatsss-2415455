import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signInWithPopup, GoogleAuthProvider, signOut,
  onAuthStateChanged, updateProfile,
} from 'firebase/auth'
import { auth } from '../firebase.js'
import { AuthContext } from './auth-context.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true) // true until Firebase answers

  // Listen, don't ask: runs once on load and on every sign-in / sign-out.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
      setLoading(false)
    })
    return unsubscribe // cleanup: stop listening
  }, [])

  async function register(name, email, password) {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(credential.user, { displayName: name })
    setUser({ ...credential.user, displayName: name }) // show the name at once
  }

  async function login(email, password) {
    const credential = await signInWithEmailAndPassword(auth, email, password)
    setUser(credential.user) // set at once so the protected page sees the user
  }

  async function loginWithGoogle() {
    const credential = await signInWithPopup(auth, new GoogleAuthProvider())
    setUser(credential.user)
  }

  function logout() {
    return signOut(auth)
  }

  const value = { user, loading, register, login, loginWithGoogle, logout }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}