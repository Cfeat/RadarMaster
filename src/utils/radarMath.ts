export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleIndex: number,
  total: number,
): { x: number; y: number } {
  const angle = (Math.PI * 2 * angleIndex) / total - Math.PI / 2
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  }
}

/** values are already in [0, 1] unit interval */
export function unitValuesToPoints(
  unitValues: number[],
  cx: number,
  cy: number,
  maxRadius: number,
): string {
  const n = unitValues.length
  if (n === 0) return ''
  return unitValues
    .map((u, i) => {
      const r = Math.max(0, Math.min(u, 1)) * maxRadius
      const { x, y } = polarToCartesian(cx, cy, r, i, n)
      return `${x},${y}`
    })
    .join(' ')
}

export function gridPolygon(
  level: number,
  levels: number,
  axes: number,
  cx: number,
  cy: number,
  maxRadius: number,
): string {
  const r = (level / levels) * maxRadius
  return Array.from({ length: axes }, (_, i) => {
    const { x, y } = polarToCartesian(cx, cy, r, i, axes)
    return `${x},${y}`
  }).join(' ')
}
