import type { ThemeId } from '../types'
import { InkCalligraphy } from './InkCalligraphy'

interface Props {
  themeId: ThemeId
}

/** Ambient decorations unique to each theme. */
export function ThemeFX({ themeId }: Props) {
  switch (themeId) {
    case 'minimal':
      return null

    case 'tech':
      return (
        <div className="theme-fx theme-fx-tech" aria-hidden>
          <div className="cp-noise" />
          <div className="cp-city" />
          <div className="cp-rain">
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                style={{
                  left: `${(i * 3.6) % 100}%`,
                  animationDelay: `${(i % 7) * 0.18}s`,
                  animationDuration: `${1.4 + (i % 5) * 0.25}s`,
                }}
              />
            ))}
          </div>
          <div className="cp-scan" />
          <div className="cp-scan cp-scan-pink" />
          <div className="cp-glitch">NEON.GRID</div>
          <div className="cp-sign cp-sign-l">夜</div>
          <div className="cp-sign cp-sign-r">街</div>
          <div className="tech-hud tech-hud-tl" />
          <div className="tech-hud tech-hud-tr" />
          <div className="tech-hud tech-hud-bl" />
          <div className="tech-hud tech-hud-br" />
          <div className="cp-hex" />
          <div className="cp-ring" />
          <div className="cp-ring cp-ring-2" />
          <div className="cp-beam cp-beam-h" />
          <div className="cp-beam cp-beam-v" />
          <div className="cp-flare cp-flare-1" />
          <div className="cp-flare cp-flare-2" />
          <div className="tech-data">
            {['SYNC', 'JACK.IN', '0xFF', 'PING', 'NOISE', 'CORE', 'WAVE', 'LOCK'].map(
              (t, i) => (
                <span key={t} style={{ animationDelay: `${i * 0.28}s` }}>
                  {t}
                </span>
              ),
            )}
          </div>
          <div className="cp-matrix">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} style={{ animationDelay: `${i * 0.35}s` }}>
                {['ア', 'カ', 'サ', 'タ', 'ナ', 'ハ', 'マ', 'ヤ', 'ラ', 'ワ', 'ン', 'ゾ'][i]}
              </span>
            ))}
          </div>
          <div className="cp-vignette" />
        </div>
      )

    case 'otherworld':
      /* 复兴：地。地球运动 式羊皮纸天文 / 启蒙几何 */
      return (
        <div className="theme-fx theme-fx-otherworld" aria-hidden>
          <div className="rn-paper" />
          <div className="rn-hatch" />
          <div className="rn-orbit rn-orbit-1" />
          <div className="rn-orbit rn-orbit-2" />
          <div className="rn-orbit rn-orbit-3" />
          <div className="rn-axis" />
          <div className="rn-compass" />
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              className="rn-star"
              style={{
                left: `${10 + ((i * 11) % 78)}%`,
                top: `${8 + ((i * 13) % 42)}%`,
                animationDelay: `${i * 0.4}s`,
              }}
            />
          ))}
          <div className="rn-caption">TERRA · MOTVS</div>
          <div className="rn-rule rn-rule-l" />
          <div className="rn-rule rn-rule-r" />
          <div className="rn-vignette" />
        </div>
      )

    case 'ink':
      return (
        <div className="theme-fx theme-fx-ink" aria-hidden>
          {/* 仅连绵群山：远近靠灰度 + 模糊 */}
          <svg
            className="ink-landscape"
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="ink-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f7f3ea" />
                <stop offset="100%" stopColor="#ebe3d4" />
              </linearGradient>
              <filter id="ink-blur-far" x="-12%" y="-12%" width="124%" height="124%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
              <filter id="ink-blur-mid" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="3.5" />
              </filter>
              <filter id="ink-blur-near" x="-6%" y="-6%" width="112%" height="112%">
                <feGaussianBlur stdDeviation="1.2" />
              </filter>
            </defs>
            <rect width="1200" height="800" fill="url(#ink-sky)" />

            <g className="ink-peak ink-peak-far" filter="url(#ink-blur-far)">
              <path d="M-60 340 C80 230 180 180 300 220 C430 140 560 100 710 170 C860 90 1000 140 1260 200 L1260 800 L-60 800 Z" />
              <path d="M200 300 C320 240 420 220 540 260 C660 200 780 190 920 240 C1040 200 1140 230 1260 270 L1260 800 L200 800 Z" />
            </g>
            <g className="ink-peak ink-peak-mid" filter="url(#ink-blur-mid)">
              <path d="M-60 430 C100 350 240 310 390 360 C540 280 700 260 860 320 C1000 270 1140 310 1260 360 L1260 800 L-60 800 Z" />
            </g>
            <g className="ink-peak ink-peak-near" filter="url(#ink-blur-near)">
              <path d="M-60 520 C120 465 280 445 450 490 C640 430 820 440 1000 480 C1120 455 1200 490 1260 510 L1260 800 L-60 800 Z" />
            </g>
            <g className="ink-peak ink-peak-front">
              <path d="M-60 600 C160 560 380 545 620 575 C860 545 1060 565 1260 585 L1260 800 L-60 800 Z" />
            </g>
          </svg>
          <InkCalligraphy />
        </div>
      )

    case 'aurora':
      return (
        <div className="theme-fx theme-fx-aurora" aria-hidden>
          <div className="au-sky" />
          <div className="au-band au-band-1" />
          <div className="au-band au-band-2" />
          <div className="au-band au-band-3" />
          <div className="au-band au-band-4" />
          <div className="au-horizon" />
          {Array.from({ length: 36 }, (_, i) => (
            <span
              key={i}
              className="au-spark"
              style={{
                left: `${2 + ((i * 7.3) % 96)}%`,
                top: `${3 + ((i * 11) % 58)}%`,
                width: i % 5 === 0 ? 2.5 : 1.5,
                height: i % 5 === 0 ? 2.5 : 1.5,
                animationDelay: `${(i % 9) * 0.28}s`,
              }}
            />
          ))}
          <div className="au-snow">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                style={{
                  left: `${(i * 8.5) % 100}%`,
                  animationDelay: `${i * 0.6}s`,
                  animationDuration: `${7 + (i % 4)}s`,
                }}
              />
            ))}
          </div>
        </div>
      )

    case 'retro':
      /* Cassette Futurism：CRT 终端 + 磁带硬件 + 命令行文字游戏感 */
      return (
        <div className="theme-fx theme-fx-retro" aria-hidden>
          <div className="cf-crt" />
          <div className="cf-scanlines" />
          <div className="cf-vhs" />
          <div className="cf-bezel" />
          <div className="cf-terminal">
            <div className="cf-term-line">BOOT // TAPE OS</div>
            <div className="cf-term-line cf-delay-1">&gt; mount tape0 … OK</div>
            <div className="cf-term-line cf-delay-2">
              &gt; READY_<span className="cf-cursor">█</span>
            </div>
          </div>
          <div className="cf-deck">
            <div className="cf-reel cf-reel-l" />
            <div className="cf-reel cf-reel-r" />
            <div className="cf-tape" />
            <div className="cf-deck-label">SIDE A</div>
          </div>
          <div className="cf-meter">
            <i style={{ height: '40%' }} />
            <i style={{ height: '70%' }} />
            <i style={{ height: '55%' }} />
            <i style={{ height: '85%' }} />
            <i style={{ height: '45%' }} />
          </div>
        </div>
      )

    case 'ocean':
      return (
        <div className="theme-fx theme-fx-ocean" aria-hidden>
          <div className="oc-wave oc-wave-1" />
          <div className="oc-wave oc-wave-2" />
          <div className="oc-wave oc-wave-3" />
          <div className="oc-caustic" />
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="oc-bubble"
              style={{
                left: `${8 + ((i * 9) % 80)}%`,
                animationDelay: `${i * 0.55}s`,
                animationDuration: `${5 + (i % 4)}s`,
              }}
            />
          ))}
        </div>
      )

    case 'garden':
      return (
        <div className="theme-fx theme-fx-garden" aria-hidden>
          <div className="gd-canopy" />
          <div className="gd-shaft gd-shaft-1" />
          <div className="gd-shaft gd-shaft-2" />
          <div className="gd-shaft gd-shaft-3" />
          <div className="gd-moss" />
          <div className="gd-branch gd-branch-l" />
          <div className="gd-branch gd-branch-r" />
          {Array.from({ length: 16 }, (_, i) => (
            <span
              key={`m-${i}`}
              className="gd-mote"
              style={{
                left: `${5 + ((i * 7) % 90)}%`,
                top: `${12 + ((i * 9) % 65)}%`,
                animationDelay: `${i * 0.35}s`,
              }}
            />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <svg
              key={`leaf-${i}`}
              className={`gd-leaf gd-leaf-${(i % 4) + 1}`}
              viewBox="0 0 40 48"
              style={{
                animationDelay: `${i * 2.4}s`,
                animationDuration: `${16 + (i % 3) * 3}s`,
                top: i % 2 === 0 ? `${5 + (i % 3) * 4}%` : `${76 + (i % 2) * 6}%`,
              }}
            >
              <path
                d="M20 2 C28 12 36 22 34 34 C30 44 20 46 20 46 C20 46 10 44 6 34 C4 22 12 12 20 2 Z"
                fill="currentColor"
              />
              <path d="M20 8 L20 42" stroke="rgba(26,40,24,0.35)" strokeWidth="1.2" fill="none" />
            </svg>
          ))}
        </div>
      )

    default:
      return null
  }
}
