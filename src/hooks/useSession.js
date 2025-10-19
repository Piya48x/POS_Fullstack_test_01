import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
export function useSession(){
  const [loading,setLoading]=useState(true); const [user,setUser]=useState(null)
  useEffect(()=>{ let ignore=false;(async()=>{ const { data }=await supabase.auth.getUser(); if(!ignore) setUser(data.user||null); setLoading(false) })();
    const { data:sub }=supabase.auth.onAuthStateChange((_e,session)=>{ setUser(session?.user||null) }); return ()=>sub.subscription.unsubscribe() },[])
  return { user, loading,
    async signIn(email,password){ const { error }=await supabase.auth.signInWithPassword({email,password}); if(error) throw error },
    async signOut(){ await supabase.auth.signOut() }
  }
}