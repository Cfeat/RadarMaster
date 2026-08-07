import { useEffect, useMemo, useState } from 'react'
import './App.css'
import './components/theme-fx.css'
import './components/diy/diy.css'
import { DataPanel } from './components/DataPanel'
import { DiyOverlay } from './components/diy/DiyOverlay'
import { DiyToolbar } from './components/diy/DiyToolbar'
import { PageBackdrop } from './components/diy/PageBackdrop'
import { RadarChart } from './components/RadarChart'
import { ThemeSwitcher } from './components/ThemeSwitcher'
import { DEFAULT_DIY, type DiyState } from './diy/types'
import { makeItem } from './diy/presets'
import { CHART_STYLES } from './themes'
import type { RadarData, ThemeId } from './types'
import {
  activeGroup,
  groupToSeries,
  resetGroupValues,
  resolveAxisRefs,
} from './utils/groups'
import { createSampleData } from './utils/sampleData'

const THEME_KEY = 'radarmaster-theme'

function loadTheme(): ThemeId {
  const saved = localStorage.getItem(THEME_KEY) as ThemeId | null
  if (saved && saved in CHART_STYLES) return saved
  return 'minimal'
}

export default function App() {
  const [themeId, setThemeId] = useState<ThemeId>(loadTheme)
  const [data, setData] = useState<RadarData>(() => createSampleData())
  const [redrawKey, setRedrawKey] = useState('init')
  const [diyOpen, setDiyOpen] = useState(false)
  const [panelOpen, setPanelOpen] = useState(true)
  const [diy, setDiy] = useState<DiyState>(DEFAULT_DIY)

  const chartStyle = CHART_STYLES[themeId]
  const group = useMemo(() => activeGroup(data), [data])
  const series = useMemo(() => groupToSeries(group), [group])
  const axisRefs = useMemo(() => resolveAxisRefs(data), [data])
  const groupCount = data.groups.length
  const groupIndex = Math.min(data.activeGroupIndex, groupCount - 1)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeId)
    localStorage.setItem(THEME_KEY, themeId)
  }, [themeId])

  const goGroup = (dir: -1 | 1) => {
    if (groupCount <= 1) return
    const next = (groupIndex + dir + groupCount) % groupCount
    setData((prev) => ({ ...prev, activeGroupIndex: next }))
    setRedrawKey(`group-${next}-${Date.now()}`)
  }

  const resetAll = () => {
    setData(createSampleData())
    setRedrawKey(`reset-all-${Date.now()}`)
  }

  const resetGroup = () => {
    setData((prev) => {
      const i = Math.min(prev.activeGroupIndex, prev.groups.length - 1)
      const groups = prev.groups.map((g, idx) =>
        idx === i ? resetGroupValues(g, prev.axes.length) : g,
      )
      return { ...prev, groups }
    })
    setRedrawKey(`reset-group-${Date.now()}`)
  }

  const exportSvg = () => {
    const svg = document.querySelector<SVGElement>('.chart-hero .chart-canvas svg')
    if (!svg) return
    const clone = svg.cloneNode(true) as SVGElement
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    const blob = new Blob(
      [`<?xml version="1.0" encoding="UTF-8"?>\n`, clone.outerHTML],
      { type: 'image/svg+xml;charset=utf-8' },
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${data.title || 'radar'}-${group.name}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  const uploadBackground = (file: File) => {
    const src = URL.createObjectURL(file)
    const kind = file.type.startsWith('video/') ? ('video' as const) : ('image' as const)
    if (diy.background.src?.startsWith('blob:')) URL.revokeObjectURL(diy.background.src)
    setDiy((prev) => ({
      ...prev,
      background: { ...prev.background, src, kind },
    }))
    setDiyOpen(true)
  }

  const uploadMedia = (file: File) => {
    const src = URL.createObjectURL(file)
    const mediaKind = file.type.startsWith('video/') ? ('video' as const) : ('image' as const)
    const item = makeItem('media', { src, mediaKind })
    setDiy((prev) => ({
      ...prev,
      items: [...prev.items, item],
      selectedId: item.id,
    }))
    setDiyOpen(true)
  }

  return (
    <div className={`app ${panelOpen ? '' : 'panel-collapsed'} ${diyOpen ? 'diy-open' : ''}`}>
      <PageBackdrop diy={diy} themeId={themeId} />
      <DiyOverlay diy={diy} onChange={setDiy} interactive={diyOpen} />

      <header className="brand-bar">
        <div className="brand">
          <div className="brand-mark">
            <span className="brand-orb" aria-hidden />
            <h1>RadarMaster</h1>
          </div>
        </div>
        <div className="header-actions">
          <ThemeSwitcher
            value={themeId}
            onChange={(id) => {
              setThemeId(id)
              setRedrawKey(`theme-${id}-${Date.now()}`)
            }}
          />
        </div>
      </header>

      <main className="workspace">
        <div className={`panel-dock ${panelOpen ? 'is-open' : 'is-closed'}`}>
          {panelOpen ? (
            <>
              <button
                type="button"
                className="panel-collapse-btn"
                onClick={() => setPanelOpen(false)}
                title="收起数据面板"
              >
                收起
              </button>
              <DataPanel
                data={data}
                themeId={themeId}
                onChange={setData}
                onImport={(next) => {
                  setData(next)
                  setRedrawKey(`import-${Date.now()}`)
                }}
              />
            </>
          ) : (
            <button
              type="button"
              className="panel-expand-btn"
              onClick={() => setPanelOpen(true)}
              title="打开数据面板"
            >
              数据
            </button>
          )}
        </div>

        <section className="chart-stage" aria-label="雷达图">
          <div className="chart-float-bar">
            <div className="chart-float-left">
              <span className="chart-title">{data.title || '雷达图'}</span>
              <span className="group-indicator">
                {group.name}
                {groupCount > 1 && (
                  <span>
                    {' '}
                    · {groupIndex + 1}/{groupCount}
                  </span>
                )}
              </span>
            </div>
            <div className="toolbar-actions">
              <button
                type="button"
                className="btn"
                aria-pressed={diyOpen}
                onClick={() => setDiyOpen((v) => !v)}
              >
                {diyOpen ? '收起 DIY' : 'DIY'}
              </button>
              <button type="button" className="btn btn-primary" onClick={exportSvg}>
                导出
              </button>
            </div>
          </div>

          <div className="chart-nav">
            <button
              type="button"
              className="nav-arrow"
              aria-label="上一组"
              disabled={groupCount <= 1}
              onClick={() => goGroup(-1)}
            >
              ‹
            </button>

            <div
              className="chart-hero"
              style={{
                transform: `scale(${diy.chartScale})`,
                opacity: diy.chartOpacity,
              }}
            >
              <RadarChart
                title={`${group.name} · ${group.left.name} vs ${group.right.name}`}
                axes={data.axes}
                series={series}
                axisRefs={axisRefs}
                themeId={themeId}
                style={chartStyle}
                redrawKey={redrawKey}
              />
            </div>

            <button
              type="button"
              className="nav-arrow"
              aria-label="下一组"
              disabled={groupCount <= 1}
              onClick={() => goGroup(1)}
            >
              ›
            </button>
          </div>

          <div className="chart-footer">
            <button type="button" className="btn btn-ghost" onClick={resetGroup}>
              重置本组
            </button>
            <button type="button" className="btn btn-ghost" onClick={resetAll}>
              全部重置
            </button>
          </div>
        </section>

        {diyOpen && (
          <aside className="diy-dock panel">
            <DiyToolbar
              diy={diy}
              onChange={setDiy}
              onUploadBackground={uploadBackground}
              onUploadMedia={uploadMedia}
            />
          </aside>
        )}
      </main>
    </div>
  )
}
