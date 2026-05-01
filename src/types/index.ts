export type UdonCondition = 'hot' | 'cold'

export interface UdonTexture {
  coreHardness: number
  surfaceSoftness: number
  elasticity: number
  smoothness: number
  koshi: number
}

export interface UdonLog {
  id: string
  storeName: string
  menuName: string
  date: string
  condition: UdonCondition
  texture: UdonTexture
  /** 1〜5：総合的なおいしさ（好み） */
  overallRating: number
  createdAt: number
}
