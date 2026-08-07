export type ThemeId =
  | 'minimal'
  | 'tech'
  | 'otherworld'
  | 'ink'
  | 'aurora'
  | 'retro'
  | 'ocean'
  | 'garden'

export interface ThemeDef {
  id: ThemeId
  name: string
  tagline: string
}

export interface PersonData {
  name: string
  color: string
  values: number[]
}

export interface CompareGroup {
  id: string
  name: string
  left: PersonData
  right: PersonData
}

export interface RadarData {
  title: string
  axes: string[]
  groups: CompareGroup[]
  activeGroupIndex: number
}

/** Flattened series for chart rendering */
export interface ChartSeries {
  id: string
  name: string
  values: number[]
  color: string
}

export interface ChartStyle {
  gridLevels: number
  showPoints: boolean
  fillOpacity: number
  strokeWidth: number
  gridStyle: 'solid' | 'dashed' | 'ornate'
  labelStyle: 'plain' | 'badge' | 'serif'
  showAxisLines: boolean
  animate: boolean
}
