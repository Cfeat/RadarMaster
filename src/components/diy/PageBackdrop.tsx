import type { DiyState } from '../../diy/types'
import type { ThemeId } from '../../types'
import { ThemeFX } from '../ThemeFX'

interface Props {
  diy: DiyState
  themeId: ThemeId
}

/** Full-viewport background (image / gif / video) + theme FX. */
export function PageBackdrop({ diy, themeId }: Props) {
  const bg = diy.background
  const bgFilter = `blur(${bg.blur}px) brightness(${bg.brightness}%) contrast(${bg.contrast}%) saturate(${bg.saturate}%)`

  return (
    <div className="page-backdrop" aria-hidden>
      {bg.src ? (
        <div className="page-bg" style={{ opacity: bg.opacity }}>
          {bg.kind === 'video' ? (
            <video
              src={bg.src}
              className={`page-bg-media fit-${bg.fit}`}
              style={{ filter: bgFilter }}
              autoPlay
              loop
              muted
              playsInline
            />
          ) : (
            <img
              src={bg.src}
              alt=""
              className={`page-bg-media fit-${bg.fit}`}
              style={{ filter: bgFilter }}
              draggable={false}
            />
          )}
        </div>
      ) : (
        <div className="page-bg-fallback" />
      )}

      {bg.vignette > 0 && (
        <div className="page-vignette" style={{ opacity: bg.vignette / 100 }} />
      )}

      <ThemeFX themeId={themeId} />
    </div>
  )
}
