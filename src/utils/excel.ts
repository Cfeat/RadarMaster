import * as XLSX from 'xlsx'
import type { CompareGroup, RadarData, ThemeId } from '../types'
import { DEFAULT_BLUE, DEFAULT_RED, createId } from '../themes'
import { createPerson } from './groups'

function toNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const n = Number(value.trim())
    return Number.isFinite(n) ? n : 0
  }
  return 0
}

function toText(value: unknown, fallback: string): string {
  if (value == null || value === '') return fallback
  return String(value).trim() || fallback
}

/**
 * Excel formats:
 * 1) 维度 | 甲 | 乙  → one group
 * 2) 维度 | 组1-甲 | 组1-乙 | 组2-甲 | 组2-乙 → multiple groups
 */
export function parseExcelToRadar(
  buffer: ArrayBuffer,
  _themeId: ThemeId,
): RadarData {
  const workbook = XLSX.read(buffer, { type: 'array' })
  const sheetName = workbook.SheetNames[0]
  if (!sheetName) throw new Error('Excel 中没有工作表')

  const sheet = workbook.Sheets[sheetName]
  const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(sheet, {
    header: 1,
    defval: null,
    raw: true,
  })

  const nonEmpty = rows.filter(
    (row) => Array.isArray(row) && row.some((c) => c != null && String(c).trim() !== ''),
  )

  if (nonEmpty.length < 2) throw new Error('数据不足')

  const header = nonEmpty[0]
  const dataRows = nonEmpty.slice(1)
  const colCount = Math.max(1, header.length - 1)
  const axes = dataRows.map((row, r) => toText(row[0], `维度 ${r + 1}`))

  const columns: { name: string; values: number[] }[] = []
  for (let c = 0; c < colCount; c++) {
    columns.push({
      name: toText(header[c + 1], `列 ${c + 1}`),
      values: dataRows.map((row) => toNumber(row[c + 1])),
    })
  }

  const groups: CompareGroup[] = []

  if (columns.length === 1) {
    groups.push({
      id: createId(),
      name: '分组 1',
      left: createPerson(columns[0].name, DEFAULT_BLUE, columns[0].values),
      right: createPerson('乙', DEFAULT_RED, axes.map(() => 0)),
    })
  } else if (columns.length === 2) {
    groups.push({
      id: createId(),
      name: '分组 1',
      left: createPerson(columns[0].name, DEFAULT_BLUE, columns[0].values),
      right: createPerson(columns[1].name, DEFAULT_RED, columns[1].values),
    })
  } else {
    // Pair columns: (0,1), (2,3), ...
    for (let i = 0; i + 1 < columns.length; i += 2) {
      const a = columns[i]
      const b = columns[i + 1]
      const groupName =
        extractGroupName(a.name) ||
        extractGroupName(b.name) ||
        `分组 ${groups.length + 1}`
      groups.push({
        id: createId(),
        name: groupName,
        left: createPerson(stripGroupPrefix(a.name), DEFAULT_BLUE, a.values),
        right: createPerson(stripGroupPrefix(b.name), DEFAULT_RED, b.values),
      })
    }
    if (columns.length % 2 === 1) {
      const last = columns[columns.length - 1]
      groups.push({
        id: createId(),
        name: extractGroupName(last.name) || `分组 ${groups.length + 1}`,
        left: createPerson(stripGroupPrefix(last.name), DEFAULT_BLUE, last.values),
        right: createPerson('乙', DEFAULT_RED, axes.map(() => 0)),
      })
    }
  }

  return {
    title: groups.length > 1 ? '多组对照' : '双人对照',
    axes,
    groups,
    activeGroupIndex: 0,
  }
}

function extractGroupName(header: string): string {
  const m = header.trim().match(/^(.+?)\s*[-_·/]\s*(.+)$/)
  if (!m) return ''
  return m[1].trim()
}

function stripGroupPrefix(header: string): string {
  const m = header.trim().match(/^.+?\s*[-_·/]\s*(.+)$/)
  return m ? m[1].trim() : header.trim()
}

export function exportTemplate(): void {
  const sample = [
    ['维度', '甲', '乙'],
    ['进攻', 86, 70],
    ['防守', 62, 88],
    ['机动', 78, 60],
    ['控制', 55, 82],
    ['资源', 70, 65],
  ]
  const ws = XLSX.utils.aoa_to_sheet(sample)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '数据')
  XLSX.writeFile(wb, 'radar-template.xlsx')
}
