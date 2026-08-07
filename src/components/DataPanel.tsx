import { useRef, useState, type DragEvent } from 'react'
import type { CompareGroup, PersonData, RadarData, ThemeId } from '../types'
import { DEFAULT_BLUE } from '../themes'
import { exportTemplate, parseExcelToRadar } from '../utils/excel'
import {
  activeGroup,
  createGroup,
  withAxisLength,
} from '../utils/groups'

interface Props {
  data: RadarData
  themeId: ThemeId
  onChange: (data: RadarData) => void
  onImport: (data: RadarData) => void
}

type Tab = 'edit' | 'import'

export function DataPanel({ data, themeId, onChange, onImport }: Props) {
  const [tab, setTab] = useState<Tab>('edit')
  const [error, setError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const group = activeGroup(data)
  const groupIndex = Math.min(data.activeGroupIndex, data.groups.length - 1)

  const patchData = (next: Partial<RadarData>) => onChange({ ...data, ...next })

  const updateGroups = (groups: CompareGroup[], activeGroupIndex = groupIndex) => {
    onChange({ ...data, groups, activeGroupIndex })
  }

  const patchActiveGroup = (patch: Partial<CompareGroup>) => {
    const groups = data.groups.map((g, i) =>
      i === groupIndex ? { ...g, ...patch } : g,
    )
    updateGroups(groups)
  }

  const patchPerson = (side: 'left' | 'right', patch: Partial<PersonData>) => {
    patchActiveGroup({
      [side]: { ...group[side], ...patch },
    })
  }

  const updateAxis = (index: number, name: string) => {
    patchData({
      axes: data.axes.map((a, i) => (i === index ? name : a)),
    })
  }

  const updateValue = (side: 'left' | 'right', axisIndex: number, raw: string) => {
    const num = Number(raw)
    const value = Number.isFinite(num) ? num : 0
    const person = group[side]
    patchPerson(side, {
      values: person.values.map((v, i) => (i === axisIndex ? value : v)),
    })
  }

  const addAxis = () => {
    const axes = [...data.axes, `维度 ${data.axes.length + 1}`]
    const groups = data.groups.map((g) => ({
      ...g,
      left: { ...g.left, values: [...g.left.values, 50] },
      right: { ...g.right, values: [...g.right.values, 50] },
    }))
    onChange({ ...data, axes, groups })
  }

  const removeAxis = (index: number) => {
    if (data.axes.length <= 3) {
      setError('至少 3 个维度')
      return
    }
    setError(null)
    const axes = data.axes.filter((_, i) => i !== index)
    const groups = data.groups.map((g) => ({
      ...g,
      left: { ...g.left, values: g.left.values.filter((_, i) => i !== index) },
      right: { ...g.right, values: g.right.values.filter((_, i) => i !== index) },
    }))
    onChange({ ...data, axes, groups })
  }

  const addGroup = () => {
    const g = createGroup(`分组 ${data.groups.length + 1}`, data.axes.length)
    const groups = [...data.groups, withAxisLength(g, data.axes.length)]
    onChange({
      ...data,
      groups,
      activeGroupIndex: groups.length - 1,
    })
  }

  const removeGroup = () => {
    if (data.groups.length <= 1) {
      setError('至少保留 1 个分组')
      return
    }
    setError(null)
    const groups = data.groups.filter((_, i) => i !== groupIndex)
    onChange({
      ...data,
      groups,
      activeGroupIndex: Math.max(0, groupIndex - 1),
    })
  }

  const handleFile = async (file: File) => {
    setError(null)
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!ext || !['xlsx', 'xls', 'csv'].includes(ext)) {
      setError('请上传表格文件')
      return
    }
    try {
      const parsed = parseExcelToRadar(await file.arrayBuffer(), themeId)
      onImport(parsed)
      setTab('edit')
    } catch (e) {
      setError(e instanceof Error ? e.message : '解析失败')
    }
  }

  return (
    <aside className="panel side-panel">
      <div className="panel-tabs" role="tablist">
        <button
          type="button"
          className="panel-tab"
          role="tab"
          aria-selected={tab === 'edit'}
          onClick={() => setTab('edit')}
        >
          数据
        </button>
        <button
          type="button"
          className="panel-tab"
          role="tab"
          aria-selected={tab === 'import'}
          onClick={() => setTab('import')}
        >
          导入
        </button>
      </div>

      <div className="panel-body">
        {error && <p className="error">{error}</p>}

        {tab === 'import' ? (
          <>
            <div
              className="dropzone"
              data-active={dragOver}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e: DragEvent) => {
                e.preventDefault()
                setDragOver(false)
                const file = e.dataTransfer.files?.[0]
                if (file) void handleFile(file)
              }}
            >
              <strong>拖入 Excel</strong>
            </div>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => inputRef.current?.click()}
              >
                选择文件
              </button>
              <button type="button" className="btn" onClick={() => exportTemplate()}>
                模板
              </button>
              <input
                ref={inputRef}
                className="file-input"
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) void handleFile(file)
                  e.target.value = ''
                }}
              />
            </div>
          </>
        ) : (
          <>
            <div className="field">
              <input
                value={data.title}
                placeholder="标题"
                onChange={(e) => patchData({ title: e.target.value })}
              />
            </div>

            <div className="group-edit-row">
              <input
                className="cell-input"
                value={group.name}
                onChange={(e) => patchActiveGroup({ name: e.target.value })}
                aria-label="分组名"
              />
              <button type="button" className="btn" onClick={addGroup}>
                + 分组
              </button>
              {data.groups.length > 1 && (
                <button type="button" className="btn" onClick={removeGroup}>
                  删除本组
                </button>
              )}
            </div>

            <div className="series-strip">
              {(['left', 'right'] as const).map((side) => {
                const p = group[side]
                return (
                  <div className="series-chip-row" key={side}>
                    <label className="color-pick" title="颜色">
                      <input
                        type="color"
                        value={normalizeHex(p.color)}
                        onChange={(e) => patchPerson(side, { color: e.target.value })}
                      />
                    </label>
                    <input
                      className="cell-input"
                      value={p.name}
                      onChange={(e) => patchPerson(side, { name: e.target.value })}
                      aria-label={side === 'left' ? '左侧名称' : '右侧名称'}
                    />
                  </div>
                )
              })}
            </div>

            <div className="matrix-wrap">
              <table className="matrix-table">
                <thead>
                  <tr>
                    <th>维度</th>
                    <th style={{ color: group.left.color }}>{group.left.name}</th>
                    <th style={{ color: group.right.color }}>{group.right.name}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.axes.map((axis, i) => (
                    <tr key={`row-${i}`}>
                      <td>
                        <input
                          className="cell-input"
                          value={axis}
                          onChange={(e) => updateAxis(i, e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          className="cell-input"
                          type="number"
                          step="any"
                          value={group.left.values[i] ?? 0}
                          onChange={(e) => updateValue('left', i, e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          className="cell-input"
                          type="number"
                          step="any"
                          value={group.right.values[i] ?? 0}
                          onChange={(e) => updateValue('right', i, e.target.value)}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="删除维度"
                          onClick={() => removeAxis(i)}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="btn-row">
              <button type="button" className="btn" onClick={addAxis}>
                + 维度
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  )
}

function normalizeHex(color: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(color)) return color
  if (/^#[0-9a-fA-F]{3}$/.test(color)) {
    const r = color[1]
    const g = color[2]
    const b = color[3]
    return `#${r}${r}${g}${g}${b}${b}`
  }
  return DEFAULT_BLUE
}
