export type MediaKind = 'image' | 'video'

export type DiyShape =
  | 'rect'
  | 'circle'
  | 'line'
  | 'star'
  | 'ring'
  | 'triangle'
  | 'hex'
  | 'diamond'

export type DiyItemType =
  | 'media'
  | 'text'
  | 'shape'
  | 'sticker'
  | 'frame'
  | 'badge'
  | 'arrow'
  | 'callout'

export type TextStyle = 'plain' | 'outline' | 'shadow'

export type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay'

export interface DiyBackground {
  src: string | null
  kind: MediaKind | null
  fit: 'cover' | 'contain' | 'fill'
  blur: number
  brightness: number
  contrast: number
  saturate: number
  opacity: number
  vignette: number
}

export interface DiyItem {
  id: string
  type: DiyItemType
  x: number
  y: number
  w: number
  h: number
  rotation: number
  opacity: number
  zIndex: number
  locked?: boolean
  flipX?: boolean
  flipY?: boolean
  src?: string
  mediaKind?: MediaKind
  text?: string
  fontSize?: number
  color?: string
  textStyle?: TextStyle
  shape?: DiyShape
  fill?: string
  stroke?: string
  stickerId?: string
  frameStyle?: 'solid' | 'dashed' | 'double' | 'polaroid'
  badgeText?: string
  blendMode?: BlendMode
  shadow?: boolean
}

export interface DiyState {
  background: DiyBackground
  items: DiyItem[]
  selectedId: string | null
  showGrid: boolean
  snap: boolean
  chartScale: number
  chartOpacity: number
}

export const DEFAULT_DIY: DiyState = {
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
  items: [],
  selectedId: null,
  showGrid: false,
  snap: true,
  chartScale: 1,
  chartOpacity: 1,
}
