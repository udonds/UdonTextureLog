import type { Session } from '@supabase/supabase-js'

export interface SupabaseAuthBarProps {
  configured: boolean
  session: Session | null
  signOut: () => Promise<void>
}

/** ログイン済み時のみヘッダーに表示（ログイン画面は LoginScreen 側） */
export function SupabaseAuthBar({
  configured,
  session,
  signOut,
}: SupabaseAuthBarProps) {
  if (!configured || !session?.user) return null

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
