import type { ThemeId } from '../lib/types'
import type { RoomTheme } from '../lib/themes'
import { ChartIcon, MarkIcon, SettingsIcon, SoundOffIcon, SoundOnIcon } from './Icons'
import { SeasonSwitcher } from './SeasonSwitcher'

interface HeaderProps {
  theme: ThemeId
  room: RoomTheme
  onTheme: (theme: ThemeId) => void
  soundOn: boolean
  onToggleSound: () => void
  onOpenTasks: () => void
  onOpenSounds: () => void
  onOpenStats: () => void
  onOpenSettings: () => void
  onHome: () => void
}

export function Header({
  theme,
  room,
  onTheme,
  soundOn,
  onToggleSound,
  onOpenTasks,
  onOpenSounds,
  onOpenStats,
  onOpenSettings,
  onHome,
}: HeaderProps) {
  return (
    <header className="room-header">
      <button
        type="button"
        className="brand"
        onClick={onHome}
        aria-label="Back to the Focus Room home page"
        title="Back to the home page"
      >
        <span className="brand-mark" aria-hidden="true">
          <MarkIcon className="h-[26px] w-[26px]" />
        </span>
        <span className="min-w-0">
          <span className="brand-name">Focus Room</span>
          <span className="brand-room">
            <span className="brand-dot" aria-hidden="true" />
            <span className="brand-season">{room.season}</span>
            <span className="brand-sep" aria-hidden="true">
              ·
            </span>
            <span className="brand-room-name">{room.room}</span>
          </span>
        </span>
      </button>

      <SeasonSwitcher theme={theme} onChange={onTheme} />

      <div className="header-actions flex items-center gap-1.5 sm:gap-2">
        <span className="header-rule" aria-hidden="true" />

        <button
          type="button"
          className="icon-btn header-task hidden md:grid min-[1180px]:hidden"
          onClick={onOpenTasks}
          aria-label="Open today's tasks"
          title="Tasks"
        >
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M9.4 6.4h9.8M9.4 12h9.8M9.4 17.6h9.8" />
            <path d="M5.2 6.2l1 1.1 1.6-1.9M5.2 11.8l1 1.1 1.6-1.9M5.2 17.4l1 1.1 1.6-1.9" />
          </svg>
        </button>

        <button
          type="button"
          className="icon-btn header-sound hidden md:grid min-[1180px]:hidden"
          onClick={onOpenSounds}
          aria-label="Open sound mix"
          title="Soundscape"
        >
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M4 10v4M8 7.4v9.2M12 4.8v14.4M16 8.6v6.8M20 10.4v3.2" />
          </svg>
        </button>

        <button
          type="button"
          className={`icon-btn sound-toggle${soundOn ? ' is-on' : ''}`}
          onClick={onToggleSound}
          aria-label={soundOn ? 'Turn ambient sound off' : 'Turn ambient sound on'}
          aria-pressed={soundOn}
          title={soundOn ? 'Sound on' : 'Sound off'}
        >
          {soundOn ? <SoundOnIcon className="h-[19px] w-[19px]" /> : <SoundOffIcon className="h-[19px] w-[19px]" />}
        </button>

        <button
          type="button"
          className="icon-btn header-stats hidden sm:grid"
          onClick={onOpenStats}
          aria-label="Open focus stats"
          title="Your rhythm"
        >
          <ChartIcon className="h-[19px] w-[19px]" />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          aria-label="Open settings"
          title="Settings"
        >
          <SettingsIcon className="h-[19px] w-[19px]" />
        </button>
      </div>
    </header>
  )
}
