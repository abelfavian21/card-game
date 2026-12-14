import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined) // undefined = sesi belum dicek
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    // Di callback ini hanya set state; jangan panggil API Supabase lain di sini
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id

  const loadProfile = useCallback(async () => {
    const { data, error: err } = await supabase.from('profiles').select('username, coins, gems').eq('id', userId).single()
    if (err) setError('Profil tidak bisa dimuat. Coba masuk ulang.')
    else { setError(''); setProfile(data) }
  }, [userId])

  useEffect(() => {
    if (!userId) { setProfile(null); setError(''); return }
    loadProfile()
  }, [userId, loadProfile])

  const value = useMemo(() => ({
    session,
    profile,
    error,
    loading: session === undefined || (Boolean(userId) && !profile && !error),
    // Saldo terbaru dari hasil beli / gacha, supaya tidak perlu fetch ulang
    setWallet: ({ coins, gems }) => setProfile((p) => (p ? { ...p, coins, gems } : p)),
    signOut: () => supabase.auth.signOut(),
  }), [session, profile, error, userId])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
