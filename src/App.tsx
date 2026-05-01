import { useEffect, useState } from 'react'
import { SupabaseAuthBar } from './components/SupabaseAuthBar'
import { UdonChart } from './components/UdonChart'
import { UdonForm } from './components/UdonForm'
import { UdonList } from './components/UdonList'
import { useSupabaseAuth } from './hooks/useSupabaseAuth'
import { useUdonLogs } from './hooks/useUdonLogs'
import type { UdonLog } from './types'
import { buildUdonLogsCsv, downloadCsv } from './utils/exportCsv'

function todayYmd(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function App() {
  const {
    configured: supabaseOn,
    session,
    loading: authLoading,
    signInWithOtp,
    signOut,
  } = useSupabaseAuth()
  const remoteUserId = session?.user.id ?? null
  const { logs, addLog, removeLog, logsLoading, logsError, storageMode } =
    useUdonLogs(remoteUserId)
  const [selectedLog, setSelectedLog] = useState<UdonLog | null>(null)

  useEffect(() => {
    if (logs.length === 0) {
      setSelectedLog(null)
      return
    }
    setSelectedLog((prev) => {
      if (!prev) return logs[0]
      return logs.some((l) => l.id === prev.id) ? prev : logs[0]
    })
  }, [logs])

  const handleExportCsv = () => {
    const csv = buildUdonLogsCsv(logs)
    downloadCsv(`udon-texture-log-${todayYmd()}.csv`, csv)
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                UdonTextureLog
              </h1>
              <p className="mt-0.5 text-sm text-neutral-500">
                讃岐うどんの食感を記録するミニマルなログ
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <SupabaseAuthBar
                configured={supabaseOn}
                session={session}
                loading={authLoading}
                signInWithOtp={signInWithOtp}
                signOut={signOut}
              />
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={logs.length === 0}
                className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 shadow-sm transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                CSVエクスポート
              </button>
            </div>
          </div>
          {supabaseOn && !authLoading && !session ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950 sm:text-sm">
              ログインすると PC とスマホで同じ記録を共有できます（未ログイン時はこの端末の
              localStorage のみ）。
            </p>
          ) : null}
          {supabaseOn && session ? (
            <p className="text-xs text-neutral-500 sm:text-sm">
              保存先: クラウド（Supabase） / このアカウント専用
            </p>
          ) : null}
          {logsError ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900 sm:text-sm">
              {logsError}
            </p>
          ) : null}
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 md:grid-cols-2 md:gap-8 md:px-6">
        <div className="min-w-0">
          {logsLoading ? (
            <p className="mb-3 text-sm text-neutral-500">読み込み中…</p>
          ) : null}
          <UdonForm
            onSave={addLog}
            disabled={storageMode === 'remote' && logsLoading}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <UdonChart log={selectedLog} />
          <UdonList
            logs={logs}
            selectedId={selectedLog?.id ?? null}
            onSelect={setSelectedLog}
            onDelete={removeLog}
          />
        </div>
      </main>
    </div>
  )
}
