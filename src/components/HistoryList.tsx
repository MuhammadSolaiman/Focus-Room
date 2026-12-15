import { useMemo, useState } from 'react'
import { groupSessionsByDay } from '../lib/stats'
import { formatDayHeading, formatDuration, formatTime } from '../lib/time'
import type { FocusSession } from '../lib/types'
import { ClockIcon } from './Icons'

export function HistoryList({ sessions, today }: { sessions: FocusSession[]; today: string }) {
  const [range, setRange] = useState<7 | 30>(7)
  const groups = useMemo(() => groupSessionsByDay(sessions, range, today), [sessions, range, today])

  return (
    <div className="history-block">
      <div className="heatmap-head">
        <h3 className="section-title">Session history</h3>
        <div className="mini-seg" role="tablist" aria-label="History range">
          {([7, 30] as const).map((days) => (
            <button
              key={days}
              type="button"
              role="tab"
              aria-selected={range === days}
              className={range === days ? 'is-active' : ''}
              onClick={() => setRange(days)}
            >
              {days} days
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="history-empty">
          <ClockIcon className="h-5 w-5" />
          <p className="history-empty-title">No sessions in this view yet.</p>
          <p className="history-empty-copy">
            Finish a focus block and it will land here, with the task name and length.
          </p>
        </div>
      ) : (
        <div className="history-list">
          {groups.map((group) => (
            <div className="history-day" key={group.day}>
              <div className="history-day-head">
                <span>{formatDayHeading(group.day, today)}</span>
                <span className="history-day-total">{formatDuration(group.seconds)}</span>
              </div>
              <ul>
                {group.sessions.map((session) => (
                  <li className="history-row" key={session.id}>
                    <span className="history-time">{formatTime(session.startedAt)}</span>
                    <span className="history-task">{session.taskTitle ?? 'Free focus'}</span>
                    <span
                      className="history-theme"
                      data-history-theme={session.theme}
                      aria-hidden="true"
                    />
                    <span className="history-duration">{formatDuration(session.seconds)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
