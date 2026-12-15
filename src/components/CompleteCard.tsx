import { formatDuration } from '../lib/time'
import type { TimerFinish } from '../lib/types'
import { CheckIcon } from './Icons'

interface CompleteCardProps {
  finish: TimerFinish | null
  onClose: () => void
  onStartNext: () => void
}

const NEXT_LABEL: Record<TimerFinish['nextMode'], string> = {
  focus: 'focus',
  short: 'short break',
  long: 'long break',
}

export function CompleteCard({ finish, onClose, onStartNext }: CompleteCardProps) {
  const open = finish !== null
  const focused = finish?.mode === 'focus'
  const nextMinutes = finish ? Math.round(finish.nextSeconds / 60) : 0
  const nextName = finish?.nextMode === 'focus' ? 'focus block' : 'break'

  return (
    <div className={`complete-wrap${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <button type="button" className="complete-backdrop" tabIndex={-1} aria-label="Close" onClick={onClose} />
      {finish && (
        <div className="complete-card" role="dialog" aria-modal="true" aria-label={focused ? 'Focus session complete' : 'Break complete'}>
          <span className="complete-badge" aria-hidden="true">
            <CheckIcon className="h-5 w-5" />
          </span>
          <p className="eyebrow">{focused ? 'Session complete' : 'Break complete'}</p>
          <h2 className="complete-title">
            {focused ? `${formatDuration(finish.seconds)} of quiet work.` : 'A little space, taken.'}
          </h2>
          <p className="complete-copy">
            {focused
              ? finish.autoStarted
                ? `Your ${nextMinutes}-minute ${nextName} has already started. ${
                    finish.nextMode === 'focus'
                      ? 'Settle back in when you are ready.'
                      : 'Stand up, look out of the window, drink some water.'
                  }`
                : `Take a ${nextMinutes}-minute ${nextName}. Stand up, look out of the window, drink some water.`
              : finish.autoStarted
                ? 'Your next focus block is already running. Settle back in when you are ready.'
                : 'When you are ready, return to the desk. The next block is waiting.'}
          </p>
          <div className="complete-actions">
            {finish.autoStarted ? (
              <button type="button" className="btn-primary" onClick={onClose}>
                Back to the room
              </button>
            ) : (
              <>
                <button type="button" className="btn-ghost" onClick={onClose}>
                  Not now
                </button>
                <button type="button" className="btn-primary" onClick={onStartNext}>
                  Start {NEXT_LABEL[finish.nextMode]}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
