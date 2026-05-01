/** プルダウンで選ぶメニュー（トッピングは含めない） */
export const UDON_MENU_PRESETS = [
  'かけうどん',
  'ぶっかけうどん',
  'ざるうどん',
  '釜揚げうどん',
  'ゆだめうどん',
  '醤油うどん',
  'カレーうどん',
  'しっぽくうどん',
] as const

/** select の value 用（保存文字列には使わない） */
export const UDON_MENU_OTHER_VALUE = '__other__' as const
