import { formatClock } from '../lib/time'
import type { Mode } from '../lib/types'
import { PauseIcon, PlayIcon, ResetIcon, SkipIcon } from './Icons'
import { ProgressRing } from './ProgressRing'

interface TimerStageProps {
  mode: Mode
  running: boolean
  remaining: number
  totalSec: number
  progress: number
  cycleFocusCount: number
  longBreakEvery: number
  activeTaskTitle: string | null
  onStart: () => void
  onPause: () => void
  onReset: () => void
  onSkip: () => void
  onSelectMode: (mode: Mode) => void
  onOpenTasks: () => void
}

const MODE_TABS: { id: Mode; label: string; short: string }[] = [
  { id: 'focus', label: 'Focus', short: 'Focus' },
  { id: 'short', label: 'Short break', short: 'Short' },
  { id: 'long', label: 'Long break', short: 'Long' },
]

const STATUS: Record<Mode, string> = {
  focus: 'Focus',
  short: 'Short break',
  long: 'Long break',
}

export function TimerStage({
  mode,
  running,
  remaining,
  totalSec,
  progress,
  cycleFocusCount,
  longBreakEvery,
  activeTaskTitle,
  onStart,
  onPause,
  onReset,
  onSkip,
  onSelectMode,
  onOpenTasks,
}: TimerStageProps) {
  const minuteAnnouncement = running ? `${Math.ceil(remaining / 60)} minutes left` : ''
  const sessionNumber = Math.min(cycleFocusCount + 1, longBreakEvery)
  const primaryLabel = running
    ? 'Pause'
    : remaining < totalSec - 1
      ? 'Resume'
      : mode === 'focus'
        ? 'Start focus'
        : 'Start break'

  return (
    <section className="stage" aria-label="Pomodoro timer">
      <div className="stage-inner">
        <div className="seg" role="tablist" aria-label="Session type">
          {MODE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              className={mode === tab.id ? 'is-active' : ''}
              onClick={() => onSelectMode(tab.id)}
            >
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.short}</span>
            </button>
          ))}
        </div>

        <ProgressRing progress={progress} running={running}>
          {activeTaskTitle ? (
            <button type="button" className="ring-task" onClick={onOpenTasks} title="Change task">
              <span className="ring-task-dot" aria-hidden="true" />
              <span className="truncate">{activeTaskTitle}</span>
            </button>
          ) : (
            <button type="button" className="ring-task is-empty" onClick={onOpenTasks}>
              Choose a task
            </button>
          )}

          <p className={`ring-time${running ? ' is-running' : ''}`}>{formatClock(remaining)}</p>

          <p className="ring-status">
            {STATUS[mode]}
            {mode === 'focus' && ` · ${sessionNumber} of ${longBreakEvery}`}
          </p>

          <div className="ring-dots" aria-hidden="true">
            {Array.from({ length: longBreakEvery }, (_, index) => {
              const isDone = index < cycleFocusCount
              const isCurrent = mode === 'focus' && index === cycleFocusCount
              return (
                <span
                  key={index}
                  className={`ring-dot${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`}
                />
              )
            })}
          </div>
        </ProgressRing>

        <div className="stage-controls">
          <button type="button" className="icon-btn icon-btn-lg" onClick={onReset} aria-label="Reset timer" title="Reset (R)">
            <ResetIcon className="h-[19px] w-[19px]" />
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={running ? onPause : onStart}
            aria-label={primaryLabel}
          >
            {running ? <PauseIcon className="h-[18px] w-[18px]" /> : <PlayIcon className="h-[18px] w-[18px]" />}
            <span>{primaryLabel}</span>
          </button>

          <button type="button" className="icon-btn icon-btn-lg" onClick={onSkip} aria-label="Skip to next session" title="Skip (S)">
            <SkipIcon className="h-[19px] w-[19px]" />
          </button>
        </div>

        <p className="stage-hint hidden md:flex">
          <kbd>space</kbd> start
          <span aria-hidden="true">·</span>
          <kbd>r</kbd> reset
          <span aria-hidden="true">·</span>
          <kbd>s</kbd> skip
          <span aria-hidden="true">·</span>
          <kbd>1–5</kbd> rooms
        </p>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {minuteAnnouncement}
        </p>
      </div>
    </section>
  )
}
