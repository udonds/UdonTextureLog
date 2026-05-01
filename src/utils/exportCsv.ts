import type { UdonLog } from '../types'

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`
  }
  return value
}

export function buildUdonLogsCsv(logs: UdonLog[]): string {
  const headers = [
    'id',
    'storeName',
    'menuName',
    'date',
    'condition',
    'coreHardness',
    'surfaceSoftness',
    'elasticity',
    'smoothness',
    'koshi',
    'overallRating',
    'createdAt',
  ] as const

  const lines: string[] = [headers.join(',')]

  for (const log of logs) {
    const row = [
      log.id,
      log.storeName,
      log.menuName,
      log.date,
      log.condition,
      String(log.texture.coreHardness),
      String(log.texture.surfaceSoftness),
      String(log.texture.elasticity),
      String(log.texture.smoothness),
      String(log.texture.koshi),
      String(log.overallRating),
      String(log.createdAt),
    ].map(escapeCsvCell)
    lines.push(row.join(','))
  }

  return lines.join('\r\n')
}

export function downloadCsv(filename: string, csvContent: string): void {
  const blob = new Blob([`\uFEFF${csvContent}`], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.append(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
