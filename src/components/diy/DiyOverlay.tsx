import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { DiyItem, DiyState } from '../../diy/types'
import { DiyItemView } from './DiyItemView'

interface Props {
  diy: DiyState
  onChange: (next: DiyState) => void
  interactive: boolean
}

const SNAP = 2

/** Full-viewport DIY layers (stickers, shapes, media…) above the page background. */
export function DiyOverlay({ diy, onChange, interactive }: Props) {
  const boardRef = useRef<HTMLDivElement>(null)
  const diyRef = useRef(diy)
  diyRef.current = diy

  const [drag, setDrag] = useState<{
    id: string
    mode: 'move' | 'resize'
    startX: number
    startY: number
    orig: DiyItem
  } | null>(null)

  useEffect(() => {
    if (!interactive) return
    const onKey = (e: KeyboardEvent) => {
      const state = diyRef.current
      const id = state.selectedId
      if (!id) return
      const item = state.items.find((i) => i.id === id)
      if (!item || item.locked) return

      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        onChange({
          ...state,
          items: state.items.filter((i) => i.id !== id),
          selectedId: null,
        })
        return
      }

      const step = e.shiftKey ? 4 : 1
      let dx = 0
      let dy = 0
      if (e.key === 'ArrowLeft') dx = -step
      else if (e.key === 'ArrowRight') dx = step
      else if (e.key === 'ArrowUp') dy = -step
      else if (e.key === 'ArrowDown') dy = step
      else return

      e.preventDefault()
      onChange({
        ...state,
        items: state.items.map((i) =>
          i.id === id
            ? {
                ...i,
                x: clamp(i.x + dx, -5, 95),
                y: clamp(i.y + dy, -5, 95),
              }
            : i,
        ),
      })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [interactive, onChange])

  if (diy.items.length === 0 && !diy.showGrid) return null

  const snapVal = (n: number) => (diy.snap ? Math.round(n / SNAP) * SNAP : n)

  const onItemPointerDown = (
    e: ReactPointerEvent,
    item: DiyItem,
    mode: 'move' | 'resize',
  ) => {
    if (!interactive) return
    if (item.locked && mode === 'move') {
      onChange({ ...diy, selectedId: item.id })
      return
    }
    e.stopPropagation()
    e.preventDefault()
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
    setDrag({
      id: item.id,
      mode,
      startX: e.clientX,
      startY: e.clientY,
      orig: { ...item },
    })
    onChange({ ...diy, selectedId: item.id })
  }

  const onPointerMove = (e: ReactPointerEvent) => {
    if (!drag || !boardRef.current) return
    const rect = boardRef.current.getBoundingClientRect()
    const dx = ((e.clientX - drag.startX) / rect.width) * 100
    const dy = ((e.clientY - drag.startY) / rect.height) * 100
    onChange({
      ...diy,
      items: diy.items.map((item) => {
        if (item.id !== drag.id) return item
        if (drag.mode === 'move') {
          return {
            ...item,
            x: snapVal(clamp(drag.orig.x + dx, -5, 95)),
            y: snapVal(clamp(drag.orig.y + dy, -5, 95)),
          }
        }
        return {
          ...item,
          w: snapVal(clamp(drag.orig.w + dx, 3, 90)),
          h: snapVal(clamp(drag.orig.h + dy, 3, 90)),
        }
      }),
    })
  }

  return (
    <div
      ref={boardRef}
      className={`diy-overlay ${diy.showGrid ? 'show-grid' : ''} ${interactive ? 'is-interactive' : ''}`}
      onPointerMove={onPointerMove}
      onPointerUp={() => setDrag(null)}
      onPointerLeave={() => setDrag(null)}
      onPointerDown={() => {
        if (interactive) onChange({ ...diy, selectedId: null })
      }}
    >
      {diy.items
        .slice()
        .sort((a, b) => a.zIndex - b.zIndex)
        .map((item) => (
          <DiyItemView
            key={item.id}
            item={item}
            selected={interactive && diy.selectedId === item.id}
            onPointerDown={(e, mode) => onItemPointerDown(e, item, mode)}
            onDoubleClick={() => {
              if (!interactive) return
              if (item.type === 'text' || item.type === 'callout') {
                const next = window.prompt('文字内容', item.text ?? '')
                if (next != null) {
                  onChange({
                    ...diy,
                    items: diy.items.map((i) =>
                      i.id === item.id ? { ...i, text: next } : i,
                    ),
                  })
                }
              }
            }}
          />
        ))}
    </div>
  )
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}
