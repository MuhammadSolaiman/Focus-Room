import { useRef, useState, type ChangeEvent, type CSSProperties } from 'react'
import { THEMES } from '../lib/themes'
import type { Preferences, ThemeId } from '../lib/types'
import { DownloadIcon, UploadIcon } from './Icons'

interface SettingsSheetProps {
  preferences: Preferences
  onChange: (patch: Partial<Preferences>) => void
  onTheme: (theme: ThemeId) => void
  onExport: () => void
  onImport: (file: File) => Promise<string | null>
  onReset: () => void
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string
  hint: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="setting-row">
      <div className="setting-copy">
        <p className="setting-label">{label}</p>
        <p className="setting-hint">{hint}</p>
      </div>
      <button
        type="button"
        className={`switch${checked ? ' is-on' : ''}`}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
      >
        <span className="switch-knob" />
      </button>
    </div>
  )
}

function NumberField({
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  suffix: string
  onChange: (value: number) => void
}) {
  return (
    <div className="number-field">
      <p className="number-label">{label}</p>
      <div className="number-control">
        <button
          type="button"
          className="number-btn"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label.toLowerCase()}`}
        >
          −
        </button>
        <span className="number-value">
          {value}
          <span className="number-suffix">{suffix}</span>
        </span>
        <button
          type="button"
          className="number-btn"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label.toLowerCase()}`}
        >
          +
        </button>
      </div>
    </div>
  )
}

export function SettingsSheet({
  preferences,
  onChange,
  onTheme,
  onExport,
  onImport,
  onReset,
}: SettingsSheetProps) {
  const [status, setStatus] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const error = await onImport(file)
    setStatus(error ?? 'Backup restored. Your room is back.')
  }

  return (
    <div className="settings">
      <section className="settings-section">
        <h3 className="section-title">Session lengths</h3>
        <div className="number-grid">
          <NumberField
            label="Focus"
            value={preferences.focus}
            min={5}
            max={90}
            suffix="m"
            onChange={(value) => onChange({ focus: value })}
          />
          <NumberField
            label="Short break"
            value={preferences.short}
            min={1}
            max={30}
            suffix="m"
            onChange={(value) => onChange({ short: value })}
          />
          <NumberField
            label="Long break"
            value={preferences.long}
            min={5}
            max={60}
            suffix="m"
            onChange={(value) => onChange({ long: value })}
          />
          <NumberField
            label="Long break every"
            value={preferences.longBreakEvery}
            min={2}
            max={8}
            suffix="×"
            onChange={(value) => onChange({ longBreakEvery: value })}
          />
        </div>
      </section>

      <section className="settings-section">
        <h3 className="section-title">Flow</h3>
        <ToggleRow
          label="Auto-start breaks"
          hint="The rest begins when focus ends."
          checked={preferences.autoStartBreaks}
          onChange={(checked) => onChange({ autoStartBreaks: checked })}
        />
        <ToggleRow
          label="Auto-start focus"
          hint="Go straight back to work after a break."
          checked={preferences.autoStartFocus}
          onChange={(checked) => onChange({ autoStartFocus: checked })}
        />
        <ToggleRow
          label="Closing chime"
          hint="A soft four-note tone at the end of a block."
          checked={preferences.chime}
          onChange={(checked) => onChange({ chime: checked })}
        />
        <ToggleRow
          label="Reduce motion"
          hint="Turn off particles and long transitions."
          checked={preferences.reduceMotion}
          onChange={(checked) => onChange({ reduceMotion: checked })}
        />
      </section>

      <section className="settings-section">
        <h3 className="section-title">Season</h3>
        <div className="theme-grid">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className={`theme-card${preferences.theme === theme.id ? ' is-active' : ''}`}
              onClick={() => onTheme(theme.id)}
              aria-pressed={preferences.theme === theme.id}
            >
              <span className="theme-card-swatch" style={{ background: theme.swatch }} />
              <span className="theme-card-copy">
                <span className="theme-card-name">{theme.season}</span>
                <span className="theme-card-room">{theme.room}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <h3 className="section-title">Volume</h3>
        <div className="setting-row">
          <div className="setting-copy">
            <p className="setting-label">Master volume</p>
            <p className="setting-hint">Sets the ceiling for every sound.</p>
          </div>
          <span className="number-value">{Math.round(preferences.masterVolume * 100)}</span>
        </div>
        <input
          className="slider slider-wide"
          type="range"
          min={0}
          max={100}
          value={Math.round(preferences.masterVolume * 100)}
          onChange={(event) => onChange({ masterVolume: Number(event.target.value) / 100 })}
          aria-label="Master volume"
          style={{ '--fill': `${Math.round(preferences.masterVolume * 100)}%` } as CSSProperties}
        />
      </section>

      <section className="settings-section">
        <h3 className="section-title">Your data</h3>
        <p className="settings-note">
          Everything is saved in this browser only. Export a backup before you clear your browser
          data or move to another device.
        </p>
        <div className="data-actions">
          <button type="button" className="btn-ghost" onClick={onExport}>
            <DownloadIcon className="h-4 w-4" />
            Export backup
          </button>
          <button type="button" className="btn-ghost" onClick={() => fileRef.current?.click()}>
            <UploadIcon className="h-4 w-4" />
            Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={handleFile}
            aria-label="Import a Focus Room backup"
          />
        </div>
        {status && (
          <p className="settings-status" role="status">
            {status}
          </p>
        )}

        {confirmReset ? (
          <div className="reset-confirm">
            <p>This removes every task, session and setting on this device. It cannot be undone.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-ghost" onClick={() => setConfirmReset(false)}>
                Keep my data
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={() => {
                  onReset()
                  setConfirmReset(false)
                  setStatus('Everything has been cleared.')
                }}
              >
                Remove all data
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="link-btn is-danger" onClick={() => setConfirmReset(true)}>
            Reset all data
          </button>
        )}
      </section>

      <section className="settings-section">
        <h3 className="section-title">Shortcuts</h3>
        <ul className="shortcut-list">
          <li>
            <kbd>space</kbd> start or pause
          </li>
          <li>
            <kbd>r</kbd> reset the timer
          </li>
          <li>
            <kbd>s</kbd> skip this session
          </li>
          <li>
            <kbd>1</kbd>–<kbd>4</kbd> switch seasons
          </li>
          <li>
            <kbd>esc</kbd> close a panel
          </li>
        </ul>
      </section>

      <p className="settings-signoff">Focus Room · made for deep work</p>
    </div>
  )
}
