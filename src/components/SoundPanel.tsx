import type { CSSProperties, ComponentType, SVGProps } from 'react'
import type { SoundId } from '../lib/types'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CupIcon,
  FlameIcon,
  LeafIcon,
  NoiseIcon,
  PadIcon,
  SparkleIcon,
  RainIcon,
  StreamIcon,
  WaveIcon,
} from './Icons'

interface SoundPanelProps {
  volumes: Record<SoundId, number>
  soundOn: boolean
  onToggleSound: () => void
  onToggle: (id: SoundId) => void
  onVolume: (id: SoundId, volume: number) => void
  onMix?: () => void
  audioError?: string | null
  className?: string
  showHead?: boolean
  onMinimize?: () => void
  minimizeSide?: 'left' | 'right'
}

export function SoundSwitch({
  soundOn,
  onToggleSound,
}: {
  soundOn: boolean
  onToggleSound: () => void
}) {
  return (
    <button
      type="button"
      className={`switch${soundOn ? ' is-on' : ''}`}
      role="switch"
      aria-checked={soundOn}
      aria-label={soundOn ? 'Turn all sound off' : 'Turn sound on'}
      onClick={onToggleSound}
    >
      <span className="switch-knob" />
    </button>
  )
}

interface SoundMeta {
  id: SoundId
  label: string
  hint: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
}

const SOUNDS: SoundMeta[] = [
  { id: 'rain', label: 'Rain', hint: 'Rain on leaves and ground', Icon: RainIcon },
  { id: 'stream', label: 'Stream', hint: 'Water flowing over rocks', Icon: StreamIcon },
  { id: 'forest', label: 'Forest', hint: 'A quiet forest with birds', Icon: LeafIcon },
  { id: 'fire', label: 'Fire', hint: 'A crackling campfire', Icon: FlameIcon },
  { id: 'cafe', label: 'Café', hint: 'A low café murmur', Icon: CupIcon },
  { id: 'waves', label: 'Waves', hint: 'Waves on a shore', Icon: WaveIcon },
  { id: 'pad', label: 'Warm pad', hint: 'A slow, warm chord', Icon: PadIcon },
  { id: 'brown', label: 'Brown noise', hint: 'A steady hush', Icon: NoiseIcon },
]

export function SoundPanel({
  volumes,
  soundOn,
  onToggleSound,
  onToggle,
  onVolume,
  onMix,
  audioError,
  className,
  showHead = true,
  onMinimize,
  minimizeSide = 'right',
}: SoundPanelProps) {
  return (
    <section className={`panel sound-panel${className ? ` ${className}` : ''}`} aria-label="Ambient sounds">
      {showHead && (
        <header className="panel-head">
          <div>
            <p className="eyebrow">Soundscape</p>
            <h2 className="panel-title">Set the air</h2>
          </div>
          <div className="panel-head-actions">
            <SoundSwitch soundOn={soundOn} onToggleSound={onToggleSound} />
            {onMinimize && (
              <button
                type="button"
                className="panel-min-btn"
                onClick={onMinimize}
                aria-label="Minimise the sound panel"
                title="Minimise"
              >
                {minimizeSide === 'left' ? (
                  <ChevronLeftIcon className="h-[15px] w-[15px]" />
                ) : (
                  <ChevronRightIcon className="h-[15px] w-[15px]" />
                )}
              </button>
            )}
          </div>
        </header>
      )}

      <div className="sound-list">
        {SOUNDS.map(({ id, label, hint, Icon }) => {
          const value = volumes[id] ?? 0
          const on = value > 0
          return (
            <div key={id} className={`sound-row${on ? ' is-on' : ''}`}>
              <button
                type="button"
                className="sound-label"
                onClick={() => onToggle(id)}
                aria-pressed={on}
                title={`${on ? 'Remove' : 'Add'} ${label.toLowerCase()} · ${hint}`}
              >
                <Icon className="h-[17px] w-[17px]" />
                <span>{label}</span>
              </button>

              <input
                className="slider"
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(value * 100)}
                onChange={(event) => onVolume(id, Number(event.target.value) / 100)}
                aria-label={`${label} volume`}
                style={{ '--fill': `${Math.round(value * 100)}%` } as CSSProperties}
              />

              <span className="sound-value">{Math.round(value * 100)}</span>
            </div>
          )
        })}
      </div>

      {onMix && (
        <div className="sound-preset">
          <button type="button" className="sound-mix-btn" onClick={onMix}>
            <SparkleIcon className="h-[15px] w-[15px]" />
            Mix it for me
          </button>
          <span className="sound-mix-note">Rain, forest, waves and a warm pad, level set.</span>
        </div>
      )}

      <footer className="panel-foot sound-foot">
        <p>Recorded loops are CC0 and bundled with the app. Pad and brown noise are made live.</p>
        {audioError && <p className="sound-error">{audioError}</p>}
      </footer>
    </section>
  )
}
