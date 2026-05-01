import type { UdonCondition, UdonLog, UdonTexture } from '../types'

export interface UdonLogRow {
  id: string
  user_id: string
  store_name: string
  menu_name: string
  date: string
  condition: string
  core_hardness: number
  surface_softness: number
  elasticity: number
  smoothness: number
  koshi: number
  overall_rating: number
  created_at: string
}

export function rowToUdonLog(row: UdonLogRow): UdonLog {
  const condition: UdonCondition =
    row.condition === 'cold' ? 'cold' : 'hot'
  const texture: UdonTexture = {
    coreHardness: row.core_hardness,
    surfaceSoftness: row.surface_softness,
    elasticity: row.elasticity,
    smoothness: row.smoothness,
    koshi: row.koshi,
  }
  return {
    id: row.id,
    storeName: row.store_name,
    menuName: row.menu_name,
    date: row.date,
    condition,
    texture,
    overallRating: row.overall_rating,
    createdAt: new Date(row.created_at).getTime(),
  }
}

export function logToInsertRow(
  userId: string,
  log: UdonLog,
): Record<string, string | number> {
  return {
    id: log.id,
    user_id: userId,
    store_name: log.storeName,
    menu_name: log.menuName,
    date: log.date,
    condition: log.condition,
    core_hardness: log.texture.coreHardness,
    surface_softness: log.texture.surfaceSoftness,
    elasticity: log.texture.elasticity,
    smoothness: log.texture.smoothness,
    koshi: log.texture.koshi,
    overall_rating: log.overallRating,
    created_at: new Date(log.createdAt).toISOString(),
  }
}
