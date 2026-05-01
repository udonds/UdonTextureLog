import { type FormEvent, useState } from 'react'
import { AUTH_LAST_EMAIL_KEY } from '../constants/authStorage'
import type { SignInWithOtpOptions } from '../hooks/useSupabaseAuth'

export interface LoginScreenProps {
  authLoading: boolean
  signInWithOtp: (
    email: string,
    opts?: SignInWithOtpOptions,
  ) => Promise<{ error: { message: string } | null }>
}

function readLastEmail(): string {
  try {
    return localStorage.getItem(AUTH_LAST_EMAIL_KEY) ?? ''
  } catch {
    return ''
  }
}

export function LoginScreen({ authLoading, signInWithOtp }: LoginScreenProps) {
  const [email, setEmail] = useState(readLastEmail)
  const [existingUser, setExistingUser] = useState(() => Boolean(readLastEmail()))
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setMessage(null)
    if (!email.trim()) {
      setMessage('メールアドレスを入力してください')
      return
    }
    setBusy(true)
    const { error } = await signInWithOtp(email.trim(), {
      existingUser: existingUser,
    })
    setBusy(false)
    if (error) {
      setMessage(error.message)
      return
    }
    setMessage(
      existingUser
        ? 'ログイン用のメールを送信しました。届いた内容に従って続行してください。'
        : '確認メールを送信しました。届いた内容に従って登録を完了してください。',
    )
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4 text-neutral-600">
        <p className="text-sm">認証を確認しています…</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <h1 className="text-center text-2xl font-semibold tracking-tight text-neutral-900">
          UdonTextureLog
        </h1>
        <p className="mt-2 text-center text-sm text-neutral-500">
          ログインして記録を同期します
        </p>
        <p className="mt-3 rounded-lg bg-neutral-50 px-3 py-2 text-center text-xs leading-relaxed text-neutral-600">
          同じブラウザではログイン状態が保持されるため、通常はこの画面は表示されません。別の端末・ブラウザやログアウト後は、メールでの確認が必要です。
        </p>

        <form
          className="mt-6 flex flex-col gap-4"
          onSubmit={(e) => void handleSubmit(e)}
        >
          <fieldset className="flex flex-col gap-2 text-sm">
            <legend className="sr-only">利用開始の種類</legend>
            <span className="font-medium text-neutral-700">利用開始</span>
            <div className="flex flex-col gap-2 sm:flex-row sm:gap-4">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="userKind"
                  checked={existingUser}
                  onChange={() => setExistingUser(true)}
                  className="accent-neutral-800"
                />
                <span>登録済み（メールのみ）</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="userKind"
                  checked={!existingUser}
                  onChange={() => setExistingUser(false)}
                  className="accent-neutral-800"
                />
                <span>はじめて利用する</span>
              </label>
            </div>
          </fieldset>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-neutral-700">メールアドレス</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-neutral-200 px-3 py-2.5 text-neutral-900 outline-none ring-neutral-400 focus:border-neutral-400 focus:ring-2"
              placeholder="you@example.com"
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="mt-1 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
          >
            {busy
              ? '送信中…'
              : existingUser
                ? 'ログイン用メールを送信'
                : '確認メールを送信（新規）'}
          </button>
        </form>
        {message ? (
          <p className="mt-4 text-center text-xs leading-relaxed text-neutral-600">
            {message}
          </p>
        ) : null}
      </div>
    </div>
  )
}
