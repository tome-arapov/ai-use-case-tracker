import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined) // undefined = still loading
  const [loaded, setLoaded] = useState({ userId: null, profile: null, error: null })
  const userId = session?.user.id ?? null

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) return
    let stale = false
    supabase.from('profiles').select('*').eq('id', userId).single().then(({ data, error }) => {
      if (!stale) setLoaded({ userId, profile: data, error: error?.message ?? null })
    })
    return () => { stale = true }
  }, [userId])

  const ready = loaded.userId === userId
  const value = {
    user: session?.user ?? null,
    profile: userId && ready ? loaded.profile : null,
    error: userId && ready ? loaded.error : null,
    loading: session === undefined || (userId !== null && !ready),
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
