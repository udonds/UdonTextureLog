import { Star } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import type { CreateUdonLogInput } from '../hooks/useUdonLogs'
import {
  UDON_MENU_OTHER_VALUE,
  UDON_MENU_PRESETS,
} from '../constants/udonMenus'
import type { UdonCondition, UdonTexture } from '../types'

function todayYmd(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const defaultTexture = (): UdonTexture => ({
  coreHardness: 3,
  surfaceSoftness: 3,
  elasticity: 3,
  smoothness: 3,
  koshi: 3,
})

export interface UdonFormProps {
  onSave: (input: CreateUdonLogInput) => void
  disabled?: boolean
}

const textureFields: {
  key: keyof UdonTexture
  label: string
  hint: string
}[] = [
  { key: 'coreHardness', label: '芯の硬さ', hint: '（ガシガシ）' },
  { key: 'surfaceSoftness', label: '表面の柔らかさ', hint: '（フワフワ）' },
  { key: 'elasticity', label: '弾力', hint: '（しこしこ・ぷりぷり）' },
  { key: 'smoothness', label: '滑らかさ', hint: '（ツルツル）' },
  {
    key: 'koshi',
    label: 'コシ',
    hint: '（表面が柔らかく、芯が硬い）',
  },
]

const defaultMenuSelect = UDON_MENU_PRESETS[0]

export function UdonForm({ onSave, disabled = false }: UdonFormProps) {
  const [storeName, setStoreName] = useState('')
  const [menuSelect, setMenuSelect] = useState<string>(defaultMenuSelect)
  const [menuOtherText, setMenuOtherText] = useState('')
  const [date, setDate] = useState(todayYmd)
  const [condition, setCondition] = useState<UdonCondition>('hot')
  const [texture, setTexture] = useState<UdonTexture>(defaultTexture)
  const [overallRating, setOverallRating] = useState(3)

  const resolvedMenuName = (): string => {
    if (menuSelect === UDON_MENU_OTHER_VALUE) {
      return menuOtherText.trim()
    }
    return menuSelect
  }

  const reset = () => {
    setStoreName('')
    setMenuSelect(defaultMenuSelect)
    setMenuOtherText('')
    setDate(todayYmd())
    setCondition('hot')
    setTexture(defaultTexture())
    setOverallRating(3)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (disabled) return
    const menuName = resolvedMenuName()
    if (!storeName.trim() || !menuName) return
    onSave({
      storeName,
      menuName,
      date,
      condition,
      texture: { ...texture },
      overallRating,
    })
    reset()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col gap-5 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm ${disabled ? 'pointer-events-none opacity-60' : ''}`}
      aria-busy={disabled}
    >
      <h2 className="text-lg font-semibold tracking-tight text-neutral-900">
        新規記録
      </h2>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-neutral-700">店名</span>
        <input
          required
          value={storeName}
          onChange={(e) => setStoreName(e.target.value)}
          className="rounded-lg border border-neutral-200 px-3 py-2 text-neutral-900 outline-none ring-neutral-400 focus:border-neutral-400 focus:ring-2"
          placeholder="例：讃岐うどん 麦の香"
        />
      </label>

      <div className="flex flex-col gap-1 text-sm">
        <label htmlFor="udon-menu" className="font-medium text-neutral-700">
          メニュー
        </label>
        <p className="text-xs leading-relaxed text-neutral-500">
          トッピングは考慮せず、麺と出汁のベースに合う種類を選んでください（例:
          わかめうどん（かけ出汁ベース）→かけうどん）。
        </p>
        <select
          id="udon-menu"
          required
          value={menuSelect}
          onChange={(e) => setMenuSelect(e.target.value)}
          className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-neutral-900 outline-none ring-neutral-400 focus:border-neutral-400 focus:ring-2"
        >
          {UDON_MENU_PRESETS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
          <option value={UDON_MENU_OTHER_VALUE}>その他（入力）</option>
        </select>
        {menuSelect === UDON_MENU_OTHER_VALUE ? (
          <label className="mt-2 flex flex-col gap-1">
            <span className="text-xs font-medium text-neutral-600">
              メニュー名（自由入力）
            </span>
            <input
              required
              value={menuOtherText}
              onChange={(e) => setMenuOtherText(e.target.value)}
              className="rounded-lg border border-neutral-200 px-3 py-2 text-neutral-900 outline-none ring-neutral-400 focus:border-neutral-400 focus:ring-2"
              placeholder="例：天ぷらうどん"
            />
          </label>
        ) : null}
      </div>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-neutral-700">日付</span>
        <input
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-lg border border-neutral-200 px-3 py-2 text-neutral-900 outline-none ring-neutral-400 focus:border-neutral-400 focus:ring-2"
        />
      </label>

      <fieldset className="flex flex-col gap-2 text-sm">
        <legend className="font-medium text-neutral-700">温 / 冷</legend>
        <div className="flex gap-4">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="condition"
              checked={condition === 'hot'}
              onChange={() => setCondition('hot')}
              className="accent-neutral-800"
            />
            <span>温かい</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="condition"
              checked={condition === 'cold'}
              onChange={() => setCondition('cold')}
              className="accent-neutral-800"
            />
            <span>冷たい</span>
          </label>
        </div>
      </fieldset>

      <div className="border-t border-neutral-100 pt-4">
        <p className="mb-3 text-sm font-medium text-neutral-700">
          食感パラメータ（1〜5）
        </p>
        <div className="flex flex-col gap-4">
          {textureFields.map(({ key, label, hint }) => (
            <label key={key} className="flex flex-col gap-1 text-sm">
              <span className="text-neutral-800">
                {label}
                <span className="text-neutral-500"> {hint}</span>
              </span>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={texture[key]}
                  onChange={(e) =>
                    setTexture((t) => ({
                      ...t,
                      [key]: Number(e.target.value) as UdonTexture[typeof key],
                    }))
                  }
                  className="h-2 flex-1 accent-neutral-800"
                />
                <span className="w-6 text-right tabular-nums text-neutral-600">
                  {texture[key]}
                </span>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-neutral-100 pt-4">
        <p className="mb-2 text-sm font-medium text-neutral-700">
          総合的なおいしさ（好み）
        </p>
        <p className="mb-3 text-xs text-neutral-500">
          星をクリックして 1〜5 で評価（キーボードでも操作可能）
        </p>
        <div className="flex items-center gap-1" role="group" aria-label="総合評価">
          {[1, 2, 3, 4, 5].map((value) => {
            const active = value <= overallRating
            return (
              <button
                key={value}
                type="button"
                onClick={() => setOverallRating(value)}
                className="rounded-md p-1 transition hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-800"
                aria-label={`総合評価 ${value}`}
                aria-pressed={active}
              >
                <Star
                  className="h-8 w-8"
                  strokeWidth={1.5}
                  fill={active ? '#f59e0b' : 'none'}
                  color={active ? '#f59e0b' : '#d4d4d4'}
                />
              </button>
            )
          })}
          <span className="ml-2 text-sm tabular-nums text-neutral-600">
            {overallRating} / 5
          </span>
        </div>
      </div>

      <button
        type="submit"
        className="mt-1 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
      >
        保存
      </button>
    </form>
  )
}
