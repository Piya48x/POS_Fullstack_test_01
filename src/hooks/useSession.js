import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export function useSession() {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    // ✅ โหลด session ครั้งแรก
    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!active) return
        if (error) console.error('getSession error:', error)
        setSession(data.session)
        setUser(data.session?.user ?? null)
        setLoading(false)
      })
      .catch(err => {
        console.error('getSession catch:', err)
        setLoading(false)
      })

    // ✅ subscribe event login/logout
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
    })

    return () => {
      active = false
      listener?.subscription?.unsubscribe?.()
    }
  }, [])

  // ✅ ฟังก์ชันเข้าสู่ระบบ
  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    setSession(data.session)
    setUser(data.user)
    return data
  }

  // ✅ ฟังก์ชันออกจากระบบ
  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setSession(null)
    setUser(null)
  }

  return { session, user, loading, signIn, signOut }
}
