import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useState } from 'react'
import { getSupabase, isSupabaseConfigured } from '../lib/supabase'

export function useSupabaseAuth() {
  const configured = isSupabaseConfigured()
  const client = configured ? getSupabase() : null

  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(configured)

  useEffect(() => {
    if (!client) {
      setLoading(false)
      setSession(null)
      return
    }

    let cancelled = false

    void client.auth.getSession().then(({ data: { session: s } }) => {
      if (!cancelled) {
        setSession(s)
        setLoading(false)
      }
    })

    const { data: sub } = client.auth.onAuthStateChange((_event, s) => {
      setSession(s)
    })

    return () => {
      cancelled = true
      sub.subscription.unsubscribe()
    }
  }, [client])

  const signInWithOtp = useCallback(
    async (email: string) => {
      if (!client) {
        return { error: new Error('Supabase が未設定です') }
      }
      return client.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}`,
        },
      })
    },
    [client],
  )

  const signOut = useCallback(async () => {
    if (!client) return
    await client.auth.signOut()
  }, [client])

  return {
    configured,
    session,
    loading,
    signInWithOtp,
    signOut,
  }
}
