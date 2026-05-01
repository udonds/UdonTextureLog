import type { Session } from '@supabase/supabase-js'
import { type FormEvent, useState } from 'react'

export interface SupabaseAuthBarProps {
  configured: boolean
  session: Session | null
  loading: boolean
  signInWithOtp: (email: string) => Promise<{ error: { message: string } | null }>
  signOut: () => Promise<void>
}

export function SupabaseAuthBar({
  configured,
  session,
  loading,
  signInWithOtp,
  signOut,
}: SupabaseAuthBarProps) {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  if (!configured) return null

  if (loading) {
    return (
      <span className="text-xs text-neutral-500 sm:text-sm">認証確認中…</span>
    )
  }

  if (session?.user) {
    return (
      <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
        <span
          className="max-w-[200px] truncate text-neutral-600"
          title={session.user.email ?? undefined}
        >
          {session.user.email}
        </span>
        <button
          type="button"
          onClick={() => void signOut()}
          className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50 sm:text-sm"
        >
          ログアウト
        </button>
      </div>
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setMessage(null)
    if (!email.trim()) {
      setMessage('メールアドレスを入力してください')
      return
    }
    setBusy(true)
    const { error } = await signInWithOtp(email)
    setBusy(false)
    if (error) {
      setMessage(error.message)
    } else {
      setMessage(
        'ログイン用のリンクをメールで送信しました。受信箱を確認してください。',
      )
      setEmail('')
    }
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-center sm:justify-end"
    >
      <input
        type="email"
        name="email"
        autoComplete="email"
        placeholder="メールアドレス"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="min-w-0 flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none ring-neutral-400 focus:border-neutral-400 focus:ring-2"
      />
      <button
        type="submit"
        disabled={busy}
        className="shrink-0 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-60 sm:text-sm"
      >
        {busy ? '送信中…' : 'マジックリンクでログイン'}
      </button>
      {message ? (
        <p className="basis-full text-xs text-neutral-600 sm:text-right">
          {message}
        </p>
      ) : null}
    </form>
  )
}
