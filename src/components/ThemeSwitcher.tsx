import { THEMES } from '../themes'
import type { ThemeId } from '../types'

interface Props {
  value: ThemeId
  onChange: (id: ThemeId) => void
}

export function ThemeSwitcher({ value, onChange }: Props) {
  return (
    <div className="theme-switch" role="group" aria-label="风格">
        {THEMES.map((theme) => (
          <button
            key={theme.id}
            type="button"
            className="theme-chip"
            aria-pressed={value === theme.id}
            title={theme.tagline}
            onClick={() => onChange(theme.id)}
          >
            {theme.name}
          </button>
        ))}
    </div>
  )
}
