import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts'
import type { UdonLog } from '../types'

export interface UdonChartProps {
  log: UdonLog | null
}

export function UdonChart({ log }: UdonChartProps) {
  const data = log
    ? [
        { axis: '芯の硬さ', value: log.texture.coreHardness },
        { axis: '表面の柔らかさ', value: log.texture.surfaceSoftness },
        { axis: '弾力', value: log.texture.elasticity },
        { axis: '滑らかさ', value: log.texture.smoothness },
        { axis: 'コシ', value: log.texture.koshi },
      ]
    : []

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 px-1">
        <h2 className="text-lg font-semibold tracking-tight text-neutral-900">
          食感レーダー
        </h2>
        {log ? (
          <p className="text-xs text-neutral-500">
            {log.storeName} · {log.menuName}
          </p>
        ) : (
          <p className="text-xs text-neutral-500">履歴を選択してください</p>
        )}
      </div>
      <div className="h-[280px] w-full min-h-[240px]">
        {log ? (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
              <PolarGrid stroke="#e5e5e5" />
              <PolarAngleAxis
                dataKey="axis"
                tick={{ fill: '#525252', fontSize: 11 }}
              />
              <PolarRadiusAxis angle={30} domain={[0, 5]} tickCount={6} />
              <Radar
                name="食感"
                dataKey="value"
                stroke="#171717"
                fill="#171717"
                fillOpacity={0.15}
              />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-neutral-200 bg-neutral-50 text-sm text-neutral-500">
            データなし
          </div>
        )}
      </div>
    </section>
  )
}
