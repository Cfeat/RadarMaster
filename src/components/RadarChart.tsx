import { formatChartValue } from '../themes'
import type { ChartSeries, ChartStyle, ThemeId } from '../types'
import { gridPolygon, polarToCartesian, unitValuesToPoints } from '../utils/radarMath'
import { normalizeValues } from '../utils/groups'

interface Props {
  title: string
  axes: string[]
  series: ChartSeries[]
  axisRefs: number[]
  themeId: ThemeId
  style: ChartStyle
  redrawKey: string
  className?: string
}

/* Extra margin so axis labels + values stay inside the viewBox */
const SIZE = 640
const CX = SIZE / 2
const CY = SIZE / 2

export function RadarChart({
  title,
  axes,
  series,
  axisRefs,
  themeId,
  style,
  redrawKey,
  className = '',
}: Props) {
  const n = axes.length
  if (n < 3) {
    return (
      <div className={`chart-canvas ${className}`.trim()}>
        <p className="hint">至少 3 个维度</p>
      </div>
    )
  }

  const maxR = 168
  const labelR = 212
  const valueR = 258
  const levels = Array.from({ length: style.gridLevels }, (_, i) => i + 1)
  const unitSeries = series.map((s) => normalizeValues(s.values, axisRefs))
  const gradId = `aurora-${redrawKey.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const inkId = `ink-${redrawKey.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const valueSeries = series.slice(0, 4)

  return (
    <div className={`chart-canvas ${className}`.trim()}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={title}>
        {themeId === 'ink' && (
          <defs>
            <filter id={inkId} x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" />
            </filter>
          </defs>
        )}

        {themeId === 'otherworld' && (
          <g className="ornament" opacity={0.65}>
            <circle cx={CX} cy={CY} r={maxR + 24} strokeDasharray="1 6" />
            <circle cx={CX} cy={CY} r={maxR + 12} />
            <circle cx={CX} cy={CY} r={10} />
            {Array.from({ length: n }, (_, i) => {
              const a = polarToCartesian(CX, CY, maxR + 24, i, n)
              return (
                <circle
                  key={i}
                  cx={a.x}
                  cy={a.y}
                  r={2.5}
                  fill="var(--accent-2)"
                  stroke="none"
                  opacity={0.5}
                />
              )
            })}
          </g>
        )}

        {themeId === 'tech' && (
          <g className="cyber-ornament">
            <circle cx={CX} cy={CY} r={maxR + 26} fill="none" stroke="rgba(0,232,240,0.25)" strokeDasharray="2 8" />
            <circle cx={CX} cy={CY} r={maxR + 14} fill="none" stroke="rgba(255,45,149,0.28)" strokeDasharray="6 4" />
            <circle cx={CX} cy={CY} r={maxR} className="radar-grid" opacity={0.5} />
            <circle cx={CX} cy={CY} r={maxR * 0.66} className="radar-grid" opacity={0.4} />
            <circle cx={CX} cy={CY} r={maxR * 0.33} className="radar-grid" opacity={0.35} />
            {Array.from({ length: n }, (_, i) => {
              const a = polarToCartesian(CX, CY, maxR + 20, i, n)
              return (
                <rect
                  key={`cp-${i}`}
                  x={a.x - 2.5}
                  y={a.y - 2.5}
                  width={5}
                  height={5}
                  fill={i % 2 ? '#ff2d95' : '#00e8f0'}
                  opacity={0.7}
                />
              )
            })}
          </g>
        )}

        {themeId === 'minimal' && (
          <g opacity={0.35}>
            <circle cx={CX} cy={CY} r={3} fill="var(--ink)" />
          </g>
        )}

        {themeId === 'retro' && (
          <g className="ornament" opacity={0.55}>
            <rect
              x={CX - maxR - 18}
              y={CY - maxR - 18}
              width={(maxR + 18) * 2}
              height={(maxR + 18) * 2}
              rx={12}
              fill="none"
              stroke="var(--accent)"
              strokeWidth={1.5}
            />
            <circle cx={CX} cy={CY} r={maxR + 8} stroke="var(--accent-2)" strokeDasharray="4 4" />
          </g>
        )}

        {themeId === 'ocean' && (
          <defs>
            <radialGradient id={`${gradId}-oc`} cx="50%" cy="55%" r="55%">
              <stop offset="0%" stopColor="rgba(61,184,197,0.18)" />
              <stop offset="100%" stopColor="rgba(61,184,197,0)" />
            </radialGradient>
          </defs>
        )}
        {themeId === 'ocean' && (
          <circle cx={CX} cy={CY} r={maxR + 28} fill={`url(#${gradId}-oc)`} />
        )}

        {themeId === 'garden' && (
          <g className="ornament" opacity={0.5}>
            {Array.from({ length: n }, (_, i) => {
              const a = polarToCartesian(CX, CY, maxR + 16, i, n)
              return (
                <circle
                  key={i}
                  cx={a.x}
                  cy={a.y}
                  r={3}
                  fill="var(--accent)"
                  opacity={0.45}
                />
              )
            })}
          </g>
        )}

        {themeId === 'aurora' && (
          <defs>
            <radialGradient id={gradId} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="rgba(77,255,176,0.14)" />
              <stop offset="55%" stopColor="rgba(139,124,255,0.08)" />
              <stop offset="100%" stopColor="rgba(77,255,176,0)" />
            </radialGradient>
          </defs>
        )}
        {themeId === 'aurora' && (
          <circle cx={CX} cy={CY} r={maxR + 36} fill={`url(#${gradId})`} />
        )}

        <g filter={themeId === 'ink' ? `url(#${inkId})` : undefined}>
          {levels.map((level) => (
            <polygon
              key={level}
              className={`radar-grid ${style.gridStyle === 'dashed' ? 'dashed' : ''} ${themeId === 'minimal' ? 'grid-minimal' : ''}`}
              points={gridPolygon(level, style.gridLevels, n, CX, CY, maxR)}
            />
          ))}

          {style.gridStyle === 'ornate' &&
            levels.map((level) => {
              if (level % 2 !== 0) return null
              const pts = Array.from({ length: n }, (_, i) =>
                polarToCartesian(CX, CY, (level / style.gridLevels) * maxR, i, n),
              )
              return pts.map((p, i) => (
                <circle
                  key={`${level}-${i}`}
                  cx={p.x}
                  cy={p.y}
                  r={2.5}
                  fill="var(--accent-2)"
                  opacity={0.5}
                />
              ))
            })}

          {style.showAxisLines &&
            axes.map((_, i) => {
              const end = polarToCartesian(CX, CY, maxR, i, n)
              return (
                <line
                  key={`axis-${i}`}
                  className={`radar-axis ${themeId === 'minimal' ? 'axis-minimal' : ''}`}
                  x1={CX}
                  y1={CY}
                  x2={end.x}
                  y2={end.y}
                />
              )
            })}

          {series.map((s, si) => {
            const units = unitSeries[si]
            const points = unitValuesToPoints(units, CX, CY, maxR)
            return (
              <g
                key={`${s.id}-${redrawKey}`}
                className={`radar-poly ${style.animate ? 'animate' : ''}`}
                style={{ animationDelay: `${si * 0.08}s` }}
              >
                <polygon
                  points={points}
                  fill={s.color}
                  fillOpacity={style.fillOpacity}
                  stroke={s.color}
                  strokeWidth={style.strokeWidth}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {style.showPoints &&
                  units.map((u, i) => {
                    const r = Math.max(0, Math.min(u, 1)) * maxR
                    const p = polarToCartesian(CX, CY, r, i, n)
                    return (
                      <circle
                        key={`${s.id}-p-${i}`}
                        className="radar-point"
                        cx={p.x}
                        cy={p.y}
                        r={themeId === 'minimal' ? 2.2 : 3.5}
                        fill={s.color}
                      />
                    )
                  })}
              </g>
            )
          })}
        </g>

        {axes.map((label, i) => {
          const lp = polarToCartesian(CX, CY, labelR, i, n)
          const vp = polarToCartesian(CX, CY, valueR, i, n)
          const anchor =
            Math.abs(lp.x - CX) < 12 ? 'middle' : lp.x > CX ? 'start' : 'end'
          const labelDy = lp.y < CY - 8 ? 0 : lp.y > CY + 8 ? 4 : 3
          const valueBlock =
            valueSeries.length === 1 ? 0 : ((valueSeries.length - 1) * 13) / 2

          return (
            <g key={`label-${i}`}>
              {style.labelStyle === 'badge' && (
                <rect
                  className="label-badge"
                  x={
                    anchor === 'middle'
                      ? lp.x - Math.min(72, 14 + label.length * 10) / 2
                      : anchor === 'start'
                        ? lp.x - 2
                        : lp.x - Math.min(72, 14 + label.length * 10) + 2
                  }
                  y={lp.y + labelDy - 13}
                  width={Math.min(72, 14 + label.length * 10)}
                  height={20}
                  rx={10}
                />
              )}
              <text
                className={`radar-label ${
                  themeId === 'otherworld' || themeId === 'ink'
                    ? 'radar-label-serif'
                    : ''
                } ${themeId === 'aurora' ? 'radar-label-aurora' : ''}`}
                x={lp.x}
                y={lp.y + labelDy}
                textAnchor={anchor}
              >
                {label}
              </text>

              {valueSeries.map((s, si) => {
                const y =
                  vp.y - valueBlock + si * 13 + (vp.y < CY ? -2 : 10)
                return (
                  <text
                    key={`${s.id}-v-${i}`}
                    className="radar-value"
                    x={vp.x}
                    y={y}
                    textAnchor={anchor}
                    fill={s.color}
                  >
                    {formatChartValue(s.values[i] ?? 0)}
                  </text>
                )
              })}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
