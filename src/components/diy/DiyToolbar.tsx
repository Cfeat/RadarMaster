import { useId } from 'react'
import type { BlendMode, DiyShape, DiyState, TextStyle } from '../../diy/types'
import { STICKERS, makeItem, typeLabel } from '../../diy/presets'
import { createId } from '../../themes'

interface Props {
  diy: DiyState
  onChange: (next: DiyState) => void
  onUploadBackground: (file: File) => void
  onUploadMedia: (file: File) => void
}

const SHAPES: { id: DiyShape; label: string }[] = [
  { id: 'rect', label: '矩形' },
  { id: 'circle', label: '椭圆' },
  { id: 'triangle', label: '三角' },
  { id: 'line', label: '直线' },
  { id: 'star', label: '星形' },
  { id: 'hex', label: '六边' },
]

export function DiyToolbar({
  diy,
  onChange,
  onUploadBackground,
  onUploadMedia,
}: Props) {
  const bgInput = useId()
  const mediaInput = useId()
  const selected = diy.items.find((i) => i.id === diy.selectedId) ?? null
  const layers = [...diy.items].sort((a, b) => b.zIndex - a.zIndex)

  const add = (item: ReturnType<typeof makeItem>) => {
    onChange({
      ...diy,
      items: [...diy.items, item],
      selectedId: item.id,
    })
  }

  const patchBg = (patch: Partial<DiyState['background']>) => {
    onChange({ ...diy, background: { ...diy.background, ...patch } })
  }

  const patchSelected = (patch: Partial<NonNullable<typeof selected>>) => {
    if (!selected) return
    onChange({
      ...diy,
      items: diy.items.map((i) => (i.id === selected.id ? { ...i, ...patch } : i)),
    })
  }

  const removeSelected = () => {
    if (!selected) return
    onChange({
      ...diy,
      items: diy.items.filter((i) => i.id !== selected.id),
      selectedId: null,
    })
  }

  const duplicateSelected = () => {
    if (!selected) return
    const copy = {
      ...selected,
      id: createId(),
      x: clamp(selected.x + 2, -5, 95),
      y: clamp(selected.y + 2, -5, 95),
      zIndex: selected.zIndex + 1,
    }
    onChange({
      ...diy,
      items: [...diy.items, copy],
      selectedId: copy.id,
    })
  }

  const bring = (dir: 'front' | 'back' | 'up' | 'down') => {
    if (!selected) return
    const zs = diy.items.map((i) => i.zIndex)
    const max = Math.max(...zs)
    const min = Math.min(...zs)
    if (dir === 'front') patchSelected({ zIndex: max + 1 })
    else if (dir === 'back') patchSelected({ zIndex: min - 1 })
    else if (dir === 'up') patchSelected({ zIndex: selected.zIndex + 1 })
    else patchSelected({ zIndex: selected.zIndex - 1 })
  }

  const resetCanvas = () => {
    if (diy.background.src?.startsWith('blob:')) {
      URL.revokeObjectURL(diy.background.src)
    }
    onChange({
      ...diy,
      items: [],
      selectedId: null,
      background: {
        src: null,
        kind: null,
        fit: 'cover',
        blur: 0,
        brightness: 100,
        contrast: 100,
        saturate: 100,
        opacity: 1,
        vignette: 0,
      },
      chartScale: 1,
      chartOpacity: 1,
      showGrid: false,
    })
  }

  return (
    <div className="diy-toolbar">
      <section className="diy-section">
        <h3 className="diy-section-title">工具</h3>
        <div className="diy-tool-grid">
          <button
            type="button"
            className="diy-tool"
            onClick={() => document.getElementById(mediaInput)?.click()}
          >
            图片
          </button>
          <button type="button" className="diy-tool" onClick={() => add(makeItem('text'))}>
            文字
          </button>
          <button type="button" className="diy-tool" onClick={() => add(makeItem('arrow'))}>
            箭头
          </button>
          <button
            type="button"
            className="diy-tool"
            onClick={() => add(makeItem('frame', { frameStyle: 'solid' }))}
          >
            边框
          </button>
          <button type="button" className="diy-tool" onClick={() => add(makeItem('badge'))}>
            标签
          </button>
          <button type="button" className="diy-tool" onClick={() => add(makeItem('callout'))}>
            标注
          </button>
        </div>
        <div className="diy-chip-row">
          {SHAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              className="diy-mini"
              onClick={() => add(makeItem('shape', { shape: s.id }))}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="diy-chip-row">
          {STICKERS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="diy-mini"
              title={s.label}
              onClick={() => add(makeItem('sticker', { stickerId: s.id }))}
            >
              {s.emoji}
            </button>
          ))}
        </div>
        <input
          id={mediaInput}
          className="file-input"
          type="file"
          accept="image/*,video/*,.gif"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) onUploadMedia(f)
            e.target.value = ''
          }}
        />
      </section>

      <section className="diy-section">
        <h3 className="diy-section-title">背景</h3>
        <div className="diy-inline">
          <button
            type="button"
            className="btn"
            onClick={() => document.getElementById(bgInput)?.click()}
          >
            {diy.background.src ? '更换' : '上传'}
          </button>
          <button
            type="button"
            className="btn"
            disabled={!diy.background.src}
            onClick={() => {
              if (diy.background.src?.startsWith('blob:')) {
                URL.revokeObjectURL(diy.background.src)
              }
              patchBg({ src: null, kind: null })
            }}
          >
            清除
          </button>
          <select
            className="cell-input diy-select"
            value={diy.background.fit}
            disabled={!diy.background.src}
            onChange={(e) =>
              patchBg({ fit: e.target.value as 'cover' | 'contain' | 'fill' })
            }
          >
            <option value="cover">填充</option>
            <option value="contain">适应</option>
            <option value="fill">拉伸</option>
          </select>
        </div>
        <input
          id={bgInput}
          className="file-input"
          type="file"
          accept="image/*,video/*,.gif"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) onUploadBackground(f)
            e.target.value = ''
          }}
        />
        {diy.background.src && (
          <div className="diy-adjust">
            <Slider
              label="模糊"
              min={0}
              max={20}
              value={diy.background.blur}
              onChange={(v) => patchBg({ blur: v })}
            />
            <Slider
              label="亮度"
              min={40}
              max={160}
              value={diy.background.brightness}
              onChange={(v) => patchBg({ brightness: v })}
            />
            <Slider
              label="对比"
              min={40}
              max={180}
              value={diy.background.contrast}
              onChange={(v) => patchBg({ contrast: v })}
            />
            <Slider
              label="饱和"
              min={0}
              max={200}
              value={diy.background.saturate}
              onChange={(v) => patchBg({ saturate: v })}
            />
            <Slider
              label="暗角"
              min={0}
              max={100}
              value={diy.background.vignette}
              onChange={(v) => patchBg({ vignette: v })}
            />
            <Slider
              label="不透明"
              min={20}
              max={100}
              value={Math.round(diy.background.opacity * 100)}
              onChange={(v) => patchBg({ opacity: v / 100 })}
            />
          </div>
        )}
      </section>

      <section className="diy-section">
        <h3 className="diy-section-title">图层</h3>
        {layers.length === 0 ? (
          <p className="diy-empty">暂无图层</p>
        ) : (
          <div className="diy-layer-list">
            {layers.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`diy-layer-item ${diy.selectedId === item.id ? 'is-on' : ''}`}
                onClick={() => onChange({ ...diy, selectedId: item.id })}
              >
                <span>{typeLabel(item.type)}</span>
                <span className="diy-layer-meta">
                  {item.locked ? '锁定 · ' : ''}
                  {item.text?.slice(0, 8) ||
                    item.badgeText ||
                    item.stickerId ||
                    item.shape ||
                    ''}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <section className="diy-section">
          <h3 className="diy-section-title">属性 · {typeLabel(selected.type)}</h3>

          {(selected.type === 'text' || selected.type === 'callout') && (
            <>
              <input
                className="cell-input"
                value={selected.text ?? ''}
                placeholder="内容"
                onChange={(e) => patchSelected({ text: e.target.value })}
              />
              <Slider
                label="字号"
                min={12}
                max={72}
                value={selected.fontSize ?? 22}
                onChange={(v) => patchSelected({ fontSize: v })}
              />
              <div className="diy-inline">
                <label className="diy-color">
                  颜色
                  <input
                    type="color"
                    value={toHex(selected.color)}
                    onChange={(e) => patchSelected({ color: e.target.value })}
                  />
                </label>
                {selected.type === 'text' && (
                  <select
                    className="cell-input diy-select"
                    value={selected.textStyle ?? 'plain'}
                    onChange={(e) =>
                      patchSelected({ textStyle: e.target.value as TextStyle })
                    }
                  >
                    <option value="plain">常规</option>
                    <option value="outline">描边</option>
                    <option value="shadow">阴影字</option>
                  </select>
                )}
                {selected.type === 'callout' && (
                  <label className="diy-color">
                    底色
                    <input
                      type="color"
                      value={toHex(selected.fill)}
                      onChange={(e) => patchSelected({ fill: e.target.value })}
                    />
                  </label>
                )}
              </div>
            </>
          )}

          {selected.type === 'badge' && (
            <>
              <input
                className="cell-input"
                value={selected.badgeText ?? ''}
                onChange={(e) => patchSelected({ badgeText: e.target.value })}
              />
              <label className="diy-color">
                颜色
                <input
                  type="color"
                  value={toHex(selected.fill)}
                  onChange={(e) => patchSelected({ fill: e.target.value })}
                />
              </label>
            </>
          )}

          {(selected.type === 'shape' ||
            selected.type === 'sticker' ||
            selected.type === 'arrow' ||
            selected.type === 'frame') && (
            <div className="diy-inline">
              <label className="diy-color">
                颜色
                <input
                  type="color"
                  value={toHex(selected.color || selected.stroke || selected.fill)}
                  onChange={(e) => {
                    if (selected.type === 'shape' || selected.type === 'frame') {
                      patchSelected({
                        stroke: e.target.value,
                        fill:
                          selected.type === 'shape'
                            ? hexAlpha(e.target.value, 0.35)
                            : selected.fill,
                      })
                    } else {
                      patchSelected({ color: e.target.value })
                    }
                  }}
                />
              </label>
              {selected.type === 'frame' && (
                <select
                  className="cell-input diy-select"
                  value={selected.frameStyle ?? 'solid'}
                  onChange={(e) =>
                    patchSelected({
                      frameStyle: e.target.value as NonNullable<
                        typeof selected.frameStyle
                      >,
                    })
                  }
                >
                  <option value="solid">实线</option>
                  <option value="dashed">虚线</option>
                  <option value="double">双线</option>
                  <option value="polaroid">相框</option>
                </select>
              )}
            </div>
          )}

          <Slider
            label="旋转"
            min={-180}
            max={180}
            value={selected.rotation}
            onChange={(v) => patchSelected({ rotation: v })}
          />
          <Slider
            label="不透明"
            min={10}
            max={100}
            value={Math.round(selected.opacity * 100)}
            onChange={(v) => patchSelected({ opacity: v / 100 })}
          />

          <select
            className="cell-input"
            value={selected.blendMode ?? 'normal'}
            onChange={(e) =>
              patchSelected({ blendMode: e.target.value as BlendMode })
            }
          >
            <option value="normal">混合 · 正常</option>
            <option value="multiply">正片叠底</option>
            <option value="screen">滤色</option>
            <option value="overlay">叠加</option>
          </select>

          <div className="diy-actions">
            <button type="button" className="btn" onClick={() => bring('up')}>
              上移
            </button>
            <button type="button" className="btn" onClick={() => bring('down')}>
              下移
            </button>
            <button type="button" className="btn" onClick={() => bring('front')}>
              置顶
            </button>
            <button type="button" className="btn" onClick={() => bring('back')}>
              置底
            </button>
            <button type="button" className="btn" onClick={duplicateSelected}>
              复制
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => patchSelected({ flipX: !selected.flipX })}
            >
              翻转
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => patchSelected({ locked: !selected.locked })}
            >
              {selected.locked ? '解锁' : '锁定'}
            </button>
            <button type="button" className="btn diy-danger" onClick={removeSelected}>
              删除
            </button>
          </div>
        </section>
      )}

      <section className="diy-section">
        <h3 className="diy-section-title">画布</h3>
        <Slider
          label="图表缩放"
          min={60}
          max={130}
          value={Math.round(diy.chartScale * 100)}
          onChange={(v) => onChange({ ...diy, chartScale: v / 100 })}
        />
        <Slider
          label="图表透明"
          min={20}
          max={100}
          value={Math.round(diy.chartOpacity * 100)}
          onChange={(v) => onChange({ ...diy, chartOpacity: v / 100 })}
        />
        <div className="diy-inline">
          <button
            type="button"
            className={`btn ${diy.showGrid ? 'is-active' : ''}`}
            onClick={() => onChange({ ...diy, showGrid: !diy.showGrid })}
          >
            网格
          </button>
          <button
            type="button"
            className={`btn ${diy.snap ? 'is-active' : ''}`}
            onClick={() => onChange({ ...diy, snap: !diy.snap })}
          >
            吸附
          </button>
          <button type="button" className="btn diy-danger" onClick={resetCanvas}>
            清空
          </button>
        </div>
        <p className="diy-hint">选中后可用方向键微调，Delete 删除</p>
      </section>
    </div>
  )
}

function Slider({
  label,
  min,
  max,
  value,
  onChange,
}: {
  label: string
  min: number
  max: number
  value: number
  onChange: (v: number) => void
}) {
  return (
    <label className="diy-slider">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  )
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function toHex(color?: string): string {
  if (color && /^#[0-9a-fA-F]{6}$/.test(color)) return color
  return '#2563EB'
}

function hexAlpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return `rgba(${r},${g},${b},${a})`
}
