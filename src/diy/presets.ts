import type { DiyItem, DiyItemType, DiyShape } from './types'
import { createId } from '../themes'

export interface StickerPreset {
  id: string
  label: string
  emoji: string
}

/** Compact, reusable marks — not emoji clutter. */
export const STICKERS: StickerPreset[] = [
  { id: 'star', label: '星', emoji: '✦' },
  { id: 'dot', label: '点', emoji: '●' },
  { id: 'ring', label: '环', emoji: '○' },
  { id: 'plus', label: '加', emoji: '+' },
  { id: 'vs', label: 'VS', emoji: 'VS' },
  { id: 'arrow', label: '箭', emoji: '→' },
  { id: 'check', label: '勾', emoji: '✓' },
  { id: 'x', label: '叉', emoji: '×' },
]

export function makeItem(
  type: DiyItemType,
  partial: Partial<DiyItem> = {},
): DiyItem {
  const base: DiyItem = {
    id: createId(),
    x: 36,
    y: 36,
    w: 18,
    h: 12,
    rotation: 0,
    opacity: 1,
    zIndex: Date.now() % 100000,
    blendMode: 'normal',
    shadow: false,
    ...partial,
    type,
  }

  if (type === 'text') {
    return {
      ...base,
      w: 28,
      h: 10,
      text: partial.text ?? '双击编辑',
      fontSize: partial.fontSize ?? 22,
      color: partial.color ?? '#ffffff',
      textStyle: partial.textStyle ?? 'plain',
    }
  }
  if (type === 'shape') {
    return {
      ...base,
      w: 16,
      h: 16,
      shape: (partial.shape as DiyShape) ?? 'rect',
      fill: partial.fill ?? 'rgba(37,99,235,0.35)',
      stroke: partial.stroke ?? '#2563EB',
    }
  }
  if (type === 'sticker') {
    return {
      ...base,
      w: 10,
      h: 10,
      stickerId: partial.stickerId ?? 'star',
      color: partial.color ?? '#2563EB',
    }
  }
  if (type === 'frame') {
    return {
      ...base,
      x: partial.x ?? 8,
      y: partial.y ?? 8,
      w: partial.w ?? 84,
      h: partial.h ?? 84,
      frameStyle: partial.frameStyle ?? 'solid',
      stroke: partial.stroke ?? '#ffffff',
      fill: 'transparent',
    }
  }
  if (type === 'badge') {
    return {
      ...base,
      w: 18,
      h: 9,
      badgeText: partial.badgeText ?? '标签',
      fill: partial.fill ?? '#2563EB',
      color: '#fff',
    }
  }
  if (type === 'arrow') {
    return {
      ...base,
      w: 20,
      h: 8,
      color: partial.color ?? '#2563EB',
    }
  }
  if (type === 'callout') {
    return {
      ...base,
      w: 22,
      h: 11,
      text: partial.text ?? '备注',
      fill: partial.fill ?? '#fef3c7',
      color: partial.color ?? '#111111',
      fontSize: partial.fontSize ?? 15,
    }
  }
  if (type === 'media') {
    return {
      ...base,
      w: 28,
      h: 20,
    }
  }
  return base
}

export function typeLabel(type: DiyItemType): string {
  const map: Record<DiyItemType, string> = {
    media: '图片',
    text: '文字',
    shape: '形状',
    sticker: '标记',
    frame: '边框',
    badge: '标签',
    arrow: '箭头',
    callout: '标注',
  }
  return map[type]
}
