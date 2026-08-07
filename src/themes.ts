import type { ChartStyle, ThemeDef, ThemeId } from './types'

export const THEMES: ThemeDef[] = [
  { id: 'minimal', name: '简约', tagline: '纯净留白' },
  { id: 'tech', name: '赛博', tagline: '霓虹夜城 · 故障美学' },
  { id: 'otherworld', name: '复兴', tagline: '羊皮纸 · 天体几何' },
  { id: 'ink', name: '水墨', tagline: '宣纸 · 篆刻 · 笔墨' },
  { id: 'aurora', name: '极光', tagline: '极夜苍穹' },
  { id: 'retro', name: '磁带', tagline: 'Cassette Futurism · 终端磷光' },
  { id: 'ocean', name: '深海', tagline: '洋流与气泡' },
  { id: 'garden', name: '林间', tagline: '林冠与光尘' },
]

export const DEFAULT_BLUE = '#2563EB'
export const DEFAULT_RED = '#DC2626'

export const CHART_STYLES: Record<ThemeId, ChartStyle> = {
  minimal: {
    gridLevels: 3,
    showPoints: false,
    fillOpacity: 0.04,
    strokeWidth: 1.25,
    gridStyle: 'solid',
    labelStyle: 'plain',
    showAxisLines: true,
    animate: true,
  },
  tech: {
    gridLevels: 6,
    showPoints: true,
    fillOpacity: 0.16,
    strokeWidth: 2.1,
    gridStyle: 'dashed',
    labelStyle: 'badge',
    showAxisLines: true,
    animate: true,
  },
  otherworld: {
    gridLevels: 4,
    showPoints: true,
    fillOpacity: 0.24,
    strokeWidth: 2.5,
    gridStyle: 'ornate',
    labelStyle: 'serif',
    showAxisLines: true,
    animate: true,
  },
  ink: {
    gridLevels: 4,
    showPoints: false,
    fillOpacity: 0.09,
    strokeWidth: 3.4,
    gridStyle: 'dashed',
    labelStyle: 'serif',
    showAxisLines: false,
    animate: true,
  },
  aurora: {
    gridLevels: 5,
    showPoints: true,
    fillOpacity: 0.18,
    strokeWidth: 2,
    gridStyle: 'solid',
    labelStyle: 'plain',
    showAxisLines: true,
    animate: true,
  },
  retro: {
    gridLevels: 5,
    showPoints: true,
    fillOpacity: 0.14,
    strokeWidth: 2,
    gridStyle: 'dashed',
    labelStyle: 'plain',
    showAxisLines: true,
    animate: true,
  },
  ocean: {
    gridLevels: 5,
    showPoints: true,
    fillOpacity: 0.18,
    strokeWidth: 2,
    gridStyle: 'solid',
    labelStyle: 'plain',
    showAxisLines: true,
    animate: true,
  },
  garden: {
    gridLevels: 4,
    showPoints: false,
    fillOpacity: 0.14,
    strokeWidth: 2.3,
    gridStyle: 'ornate',
    labelStyle: 'serif',
    showAxisLines: false,
    animate: true,
  },
}

export function createId(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function formatChartValue(v: number): string {
  if (!Number.isFinite(v)) return '—'
  const abs = Math.abs(v)
  if (abs >= 1000) return Math.round(v).toLocaleString('zh-CN')
  if (Number.isInteger(v)) return String(v)
  if (abs >= 10) return v.toFixed(1)
  if (abs >= 1) return String(Number(v.toFixed(2)))
  return String(Number(v.toPrecision(2)))
}
