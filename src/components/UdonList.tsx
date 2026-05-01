import { Star, Trash2 } from 'lucide-react'
import type { UdonLog } from '../types'

export interface UdonListProps {
  logs: UdonLog[]
  selectedId: string | null
  onSelect: (log: UdonLog) => void
  onDelete: (id: string) => void
}

function StarsDisplay({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" title={`${value}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className="h-3.5 w-3.5"
          strokeWidth={1.5}
          fill={i <= value ? '#f59e0b' : 'none'}
          color={i <= value ? '#f59e0b' : '#d4d4d4'}
        />
      ))}
    </span>
  )
}

export function UdonList({
  logs,
  selectedId,
  onSelect,
  onDelete,
}: UdonListProps) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-lg font-semibold tracking-tight text-neutral-900">
        履歴
      </h2>
      <div className="overflow-x-auto rounded-lg border border-neutral-100">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
              <th className="px-3 py-2 font-medium">店名</th>
              <th className="px-3 py-2 font-medium">メニュー</th>
              <th className="px-3 py-2 font-medium">日付</th>
              <th className="px-3 py-2 font-medium">温/冷</th>
              <th className="px-3 py-2 font-medium">総合評価</th>
              <th className="w-10 px-2 py-2" aria-label="削除" />
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-8 text-center text-neutral-500"
                >
                  まだ記録がありません
                </td>
              </tr>
            ) : (
              logs.map((log) => {
                const selected = log.id === selectedId
                return (
                  <tr
                    key={log.id}
                    onClick={() => onSelect(log)}
                    className={`cursor-pointer border-b border-neutral-100 transition last:border-b-0 ${
                      selected
                        ? 'bg-amber-50/80 hover:bg-amber-50'
                        : 'hover:bg-neutral-50'
                    }`}
                  >
                    <td className="px-3 py-2 font-medium text-neutral-900">
                      {log.storeName}
                    </td>
                    <td className="max-w-[140px] truncate px-3 py-2 text-neutral-700">
                      {log.menuName}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums text-neutral-600">
                      {log.date}
                    </td>
                    <td className="px-3 py-2 text-neutral-600">
                      {log.condition === 'hot' ? '温' : '冷'}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <StarsDisplay value={log.overallRating} />
                        <span className="text-xs tabular-nums text-neutral-500">
                          {log.overallRating}/5
                        </span>
                      </div>
                    </td>
                    <td className="px-1 py-1 text-right">
                      <button
                        type="button"
                        className="inline-flex rounded-md p-2 text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label="この記録を削除"
                        onClick={(e) => {
                          e.stopPropagation()
                          onDelete(log.id)
                        }}
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2} />
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
