import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useState } from 'react'
import { AUTH_LAST_EMAIL_KEY } from '../constants/authStorage'
import { getSupabase, isSupabaseConfigured } from '../lib/supabase'

export type SignInWithOtpOptions = {
  /** true のとき既存ユーザーのみ（新規登録メールは送らない） */
  existingUser?: boolean
}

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
        const em = s?.user?.email
        if (em) {
          try {
            localStorage.setItem(AUTH_LAST_EMAIL_KEY, em)
          } catch {
            /* ignore */
          }
        }
        setLoading(false)
      }
    })

    const { data: sub } = client.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      const em = s?.user?.email
      if (em) {
        try {
          localStorage.setItem(AUTH_LAST_EMAIL_KEY, em)
        } catch {
          /* ignore */
        }
      }
    })

    return () => {
      cancelled = true
      sub.subscription.unsubscribe()
    }
  }, [client])

  const signInWithOtp = useCallback(
    async (email: string, opts?: SignInWithOtpOptions) => {
      if (!client) {
        return { error: new Error('Supabase が未設定です') }
      }
      const existingUser = opts?.existingUser === true
      return client.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}`,
          shouldCreateUser: !existingUser,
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
