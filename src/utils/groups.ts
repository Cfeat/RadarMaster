import type { ChartSeries, CompareGroup, PersonData, RadarData } from '../types'
import { DEFAULT_BLUE, DEFAULT_RED, createId } from '../themes'

export function createPerson(
  name: string,
  color: string,
  values: number[],
): PersonData {
  return { name, color, values: [...values] }
}

export function createGroup(
  name: string,
  axisCount: number,
  leftName = '甲',
  rightName = '乙',
): CompareGroup {
  const mid = Array.from({ length: axisCount }, () => 50)
  return {
    id: createId(),
    name,
    left: createPerson(leftName, DEFAULT_BLUE, mid),
    right: createPerson(rightName, DEFAULT_RED, mid),
  }
}

export function resetGroupValues(group: CompareGroup, axisCount: number): CompareGroup {
  const mid = Array.from({ length: axisCount }, () => 50)
  return {
    ...group,
    left: { ...group.left, values: [...mid] },
    right: { ...group.right, values: [...mid] },
  }
}

export function activeGroup(data: RadarData): CompareGroup {
  const i = Math.min(
    Math.max(0, data.activeGroupIndex),
    Math.max(0, data.groups.length - 1),
  )
  return data.groups[i] ?? createGroup('分组 1', data.axes.length)
}

export function groupToSeries(group: CompareGroup): ChartSeries[] {
  return [
    {
      id: `${group.id}-L`,
      name: group.left.name,
      values: group.left.values,
      color: group.left.color,
    },
    {
      id: `${group.id}-R`,
      name: group.right.name,
      values: group.right.values,
      color: group.right.color,
    },
  ]
}

/** Max across all groups on each axis — shared relative ceiling. */
export function resolveAxisRefs(data: RadarData): number[] {
  const EPS = 1e-9
  return data.axes.map((_, i) => {
    let max = 0
    for (const g of data.groups) {
      max = Math.max(max, Math.abs(g.left.values[i] ?? 0), Math.abs(g.right.values[i] ?? 0))
    }
    return max > EPS ? max : 1
  })
}

export function normalizeValues(values: number[], axisRefs: number[]): number[] {
  const EPS = 1e-9
  return values.map((v, i) => {
    const ref = Math.max(axisRefs[i] ?? 1, EPS)
    const u = v / ref
    if (!Number.isFinite(u)) return 0
    return Math.max(0, Math.min(1, u))
  })
}

export function withAxisLength(group: CompareGroup, axisCount: number): CompareGroup {
  const fit = (p: PersonData): PersonData => {
    const values = Array.from({ length: axisCount }, (_, i) => p.values[i] ?? 50)
    return { ...p, values }
  }
  return { ...group, left: fit(group.left), right: fit(group.right) }
}
