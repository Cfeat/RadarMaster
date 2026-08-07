import type { CSSProperties, PointerEvent } from 'react'
import type { DiyItem } from '../../diy/types'
import { STICKERS } from '../../diy/presets'

interface Props {
  item: DiyItem
  selected: boolean
  onPointerDown: (e: PointerEvent, mode: 'move' | 'resize') => void
  onDoubleClick?: () => void
}

export function DiyItemView({ item, selected, onPointerDown, onDoubleClick }: Props) {
  const flips = `${item.flipX ? 'scaleX(-1)' : ''} ${item.flipY ? 'scaleY(-1)' : ''}`.trim()
  const style: CSSProperties = {
    left: `${item.x}%`,
    top: `${item.y}%`,
    width: `${item.w}%`,
    height: `${item.h}%`,
    opacity: item.opacity,
    transform: `rotate(${item.rotation}deg) ${flips}`,
    zIndex: item.zIndex,
    mixBlendMode: (item.blendMode && item.blendMode !== 'normal'
      ? item.blendMode
      : undefined) as CSSProperties['mixBlendMode'],
    filter: item.shadow ? 'drop-shadow(0 6px 10px rgba(0,0,0,0.35))' : undefined,
  }

  return (
    <div
      className={`diy-item ${selected ? 'is-selected' : ''} ${item.locked ? 'is-locked' : ''}`}
      style={style}
      onPointerDown={(e) => onPointerDown(e, 'move')}
      onDoubleClick={onDoubleClick}
    >
      {renderBody(item)}
      {selected && !item.locked && (
        <button
          type="button"
          className="diy-resize"
          aria-label="缩放"
          onPointerDown={(e) => {
            e.stopPropagation()
            onPointerDown(e, 'resize')
          }}
        />
      )}
    </div>
  )
}

function renderBody(item: DiyItem) {
  if (item.type === 'media' && item.src) {
    if (item.mediaKind === 'video') {
      return (
        <video
          src={item.src}
          className="diy-media"
          autoPlay
          loop
          muted
          playsInline
          draggable={false}
        />
      )
    }
    return <img src={item.src} alt="" className="diy-media" draggable={false} />
  }

  if (item.type === 'text') {
    return (
      <div
        className={`diy-text style-${item.textStyle ?? 'plain'}`}
        style={{ color: item.color, fontSize: item.fontSize }}
      >
        {item.text}
      </div>
    )
  }

  if (item.type === 'callout') {
    return (
      <div className="diy-callout" style={{ background: item.fill, color: item.color }}>
        <span style={{ fontSize: item.fontSize }}>{item.text}</span>
        <i className="diy-callout-tail" style={{ borderTopColor: item.fill }} />
      </div>
    )
  }

  if (item.type === 'sticker') {
    const sticker = STICKERS.find((s) => s.id === item.stickerId) ?? STICKERS[0]
    return (
      <div className="diy-sticker" style={{ color: item.color }}>
        {sticker.emoji}
      </div>
    )
  }

  if (item.type === 'badge') {
    return (
      <div className="diy-badge" style={{ background: item.fill, color: item.color }}>
        {item.badgeText}
      </div>
    )
  }

  if (item.type === 'arrow') {
    return (
      <svg className="diy-arrow" viewBox="0 0 100 40" style={{ color: item.color }}>
        <path
          d="M4 20 H78 L62 8 M78 20 L62 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (item.type === 'frame') {
    return (
      <div
        className={`diy-frame frame-${item.frameStyle ?? 'solid'}`}
        style={{ borderColor: item.stroke }}
      />
    )
  }

  if (item.type === 'shape') {
    return <Shape item={item} />
  }

  return null
}

function Shape({ item }: { item: DiyItem }) {
  const fill = item.fill ?? 'transparent'
  const stroke = item.stroke ?? '#2563EB'
  if (item.shape === 'circle' || item.shape === 'ring') {
    return (
      <div
        className="diy-shape"
        style={{
          borderRadius: '50%',
          background: item.shape === 'ring' ? 'transparent' : fill,
          border: `3px solid ${stroke}`,
        }}
      />
    )
  }
  if (item.shape === 'triangle') {
    return (
      <svg className="diy-shape-svg" viewBox="0 0 100 100">
        <polygon points="50,8 92,90 8,90" fill={fill} stroke={stroke} strokeWidth="4" />
      </svg>
    )
  }
  if (item.shape === 'star') {
    return (
      <svg className="diy-shape-svg" viewBox="0 0 100 100">
        <polygon
          points="50,5 61,38 96,38 68,59 79,92 50,72 21,92 32,59 4,38 39,38"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
        />
      </svg>
    )
  }
  if (item.shape === 'hex') {
    return (
      <svg className="diy-shape-svg" viewBox="0 0 100 100">
        <polygon
          points="50,4 90,27 90,73 50,96 10,73 10,27"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
        />
      </svg>
    )
  }
  if (item.shape === 'diamond') {
    return (
      <svg className="diy-shape-svg" viewBox="0 0 100 100">
        <polygon points="50,6 94,50 50,94 6,50" fill={fill} stroke={stroke} strokeWidth="3" />
      </svg>
    )
  }
  if (item.shape === 'line') {
    return (
      <div
        className="diy-shape"
        style={{
          background: stroke,
          height: '22%',
          marginTop: '39%',
          borderRadius: 99,
        }}
      />
    )
  }
  return (
    <div className="diy-shape" style={{ background: fill, border: `3px solid ${stroke}` }} />
  )
}
