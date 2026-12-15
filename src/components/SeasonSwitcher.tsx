import { THEMES } from '../lib/themes'
import type { ThemeId } from '../lib/types'

interface SeasonSwitcherProps {
  theme: ThemeId
  onChange: (theme: ThemeId) => void
}

export function SeasonSwitcher({ theme, onChange }: SeasonSwitcherProps) {
  return (
    <div className="season-switcher" role="group" aria-label="Season theme">
      {THEMES.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`season-option${item.id === theme ? ' is-active' : ''}`}
          onClick={() => onChange(item.id)}
          aria-label={`${item.season} season`}
          aria-pressed={item.id === theme}
          title={`${item.season} · ${item.room}`}
        >
          <span className="season-dot" style={{ background: item.swatch }} aria-hidden="true" />
          <span className="season-name">{item.season}</span>
        </button>
      ))}
    </div>
  )
}
