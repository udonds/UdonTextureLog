import { useCallback, useEffect, useMemo, useState } from 'react'
import { getSupabase, isSupabaseConfigured } from '../lib/supabase'
import { logToInsertRow, rowToUdonLog, type UdonLogRow } from '../lib/udonLogDb'
import type { UdonCondition, UdonLog, UdonTexture } from '../types'

const STORAGE_KEY = 'udon-texture-logs'

function todayYmd(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function createDummyLogs(): UdonLog[] {
  const now = Date.now()
  return [
    {
      id: crypto.randomUUID(),
      storeName: '讃岐うどん 麦の香',
      menuName: 'かけうどん（温）',
      date: todayYmd(),
      condition: 'hot',
      texture: {
        coreHardness: 4,
        surfaceSoftness: 2,
        elasticity: 5,
        smoothness: 3,
        koshi: 5,
      },
      overallRating: 5,
      createdAt: now - 86_400_000,
    },
    {
      id: crypto.randomUUID(),
      storeName: '手打十段 バカ一代',
      menuName: 'ざるうどん（冷）',
      date: todayYmd(),
      condition: 'cold',
      texture: {
        coreHardness: 2,
        surfaceSoftness: 4,
        elasticity: 3,
        smoothness: 5,
        koshi: 3,
      },
      overallRating: 4,
      createdAt: now - 43_200_000,
    },
  ]
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function clampRating(n: number): number {
  if (Number.isNaN(n)) return 3
  return Math.min(5, Math.max(1, Math.round(n)))
}

function normalizeLog(raw: unknown): UdonLog | null {
  if (!isRecord(raw)) return null
  const id = typeof raw.id === 'string' ? raw.id : ''
  const storeName = typeof raw.storeName === 'string' ? raw.storeName : ''
  const menuName = typeof raw.menuName === 'string' ? raw.menuName : ''
  const date = typeof raw.date === 'string' ? raw.date : todayYmd()
  const condition: UdonCondition =
    raw.condition === 'cold' ? 'cold' : 'hot'
  const textureRaw = raw.texture
  if (!isRecord(textureRaw)) return null
  const clampAxis = (n: unknown): number => {
    const x = Math.round(Number(n))
    if (Number.isNaN(x)) return 1
    return Math.min(5, Math.max(1, x))
  }
  const texture: UdonTexture = {
    coreHardness: clampAxis(textureRaw.coreHardness),
    surfaceSoftness: clampAxis(textureRaw.surfaceSoftness),
    elasticity: clampAxis(textureRaw.elasticity),
    smoothness: clampAxis(textureRaw.smoothness),
    koshi: clampAxis(textureRaw.koshi),
  }
  const createdAt =
    typeof raw.createdAt === 'number' ? raw.createdAt : Date.now()
  const overallRating =
    typeof raw.overallRating === 'number'
      ? clampRating(raw.overallRating)
      : 3
  if (!id) return null
  return {
    id,
    storeName,
    menuName,
    date,
    condition,
    texture,
    overallRating,
    createdAt,
  }
}

function loadFromStorage(): UdonLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map(normalizeLog)
      .filter((x): x is UdonLog => x !== null)
  } catch {
    return []
  }
}

function persist(logs: UdonLog[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs))
}

export interface CreateUdonLogInput {
  storeName: string
  menuName: string
  date: string
  condition: UdonCondition
  texture: UdonTexture
  overallRating: number
}

export function useUdonLogs(remoteUserId: string | null) {
  const [logs, setLogs] = useState<UdonLog[]>([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [logsError, setLogsError] = useState<string | null>(null)

  const useRemote =
    isSupabaseConfigured() && remoteUserId !== null && getSupabase() !== null

  useEffect(() => {
    let cancelled = false

    async function loadRemote() {
      const supabase = getSupabase()
      if (!supabase || !remoteUserId) return
      setLogsLoading(true)
      setLogsError(null)
      const { data, error } = await supabase
        .from('udon_logs')
        .select('*')
        .eq('user_id', remoteUserId)
        .order('created_at', { ascending: false })
      if (cancelled) return
      if (error) {
        setLogsError(error.message)
        setLogs([])
      } else {
        const rows = (data ?? []) as UdonLogRow[]
        setLogs(rows.map(rowToUdonLog))
      }
      setLogsLoading(false)
    }

    function loadLocal() {
      setLogsLoading(true)
      setLogsError(null)
      let next = loadFromStorage()
      if (next.length === 0) {
        next = createDummyLogs()
        persist(next)
      }
      setLogs(next)
      setLogsLoading(false)
    }

    if (useRemote) {
      void loadRemote()
    } else {
      loadLocal()
    }

    return () => {
      cancelled = true
    }
  }, [useRemote, remoteUserId])

  const addLog = useCallback(
    (input: CreateUdonLogInput) => {
      const entry: UdonLog = {
        id: crypto.randomUUID(),
        storeName: input.storeName.trim(),
        menuName: input.menuName.trim(),
        date: input.date,
        condition: input.condition,
        texture: { ...input.texture },
        overallRating: clampRating(input.overallRating),
        createdAt: Date.now(),
      }

      if (useRemote && remoteUserId) {
        const supabase = getSupabase()
        if (!supabase) return entry

        void (async () => {
          setLogsError(null)
          const row = logToInsertRow(remoteUserId, entry)
          const { error } = await supabase.from('udon_logs').insert(row)
          if (error) {
            setLogsError(error.message)
            return
          }
          setLogs((prev) => [entry, ...prev])
        })()
        return entry
      }

      setLogs((prev) => {
        const next = [entry, ...prev]
        persist(next)
        return next
      })
      return entry
    },
    [remoteUserId, useRemote],
  )

  const removeLog = useCallback(
    (id: string) => {
      if (useRemote && remoteUserId) {
        const supabase = getSupabase()
        if (!supabase) return

        void (async () => {
          setLogsError(null)
          const { error } = await supabase
            .from('udon_logs')
            .delete()
            .eq('id', id)
            .eq('user_id', remoteUserId)
          if (error) {
            setLogsError(error.message)
            return
          }
          setLogs((prev) => prev.filter((l) => l.id !== id))
        })()
        return
      }

      setLogs((prev) => {
        const next = prev.filter((l) => l.id !== id)
        persist(next)
        return next
      })
    },
    [remoteUserId, useRemote],
  )

  return useMemo(
    () => ({
      logs,
      addLog,
      removeLog,
      logsLoading,
      logsError,
      storageMode: useRemote ? ('remote' as const) : ('local' as const),
    }),
    [logs, addLog, removeLog, logsLoading, logsError, useRemote],
  )
}
