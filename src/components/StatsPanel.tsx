import { useMemo } from 'react'
import {
  currentStreak,
  daySeries,
  timeOfDaySplit,
  topTasks,
  totalSeconds,
  totalsByDay,
  weeklyBuckets,
  type DayPart,
} from '../lib/stats'
import { formatDayLong, formatDuration, formatHours, parseDayKey } from '../lib/time'
import type { FocusSession } from '../lib/types'
import { Heatmap } from './Heatmap'
import { HistoryList } from './HistoryList'

interface StatsPanelProps {
  sessions: FocusSession[]
  today: string
}

const PART_LABELS: Record<DayPart, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
}

const sumSeconds = (items: { seconds: number }[]): number =>
  items.reduce((total, item) => total + item.seconds, 0)

const weekdayShort = (key: string): string =>
  parseDayKey(key).toLocaleDateString(undefined, { weekday: 'short' })

const weekLabel = (key: string): string =>
  parseDayKey(key).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

function Tile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="stat-tile">
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      <p className="stat-hint">{hint}</p>
    </div>
  )
}

export function StatsPanel({ sessions, today }: StatsPanelProps) {
  const totals = useMemo(() => totalsByDay(sessions), [sessions])
  const todayTotal = totals[today] ?? { seconds: 0, sessions: 0 }
  const streak = currentStreak(totals, today)
  const allTime = totalSeconds(sessions)

  const last7 = useMemo(() => daySeries(sessions, 7, today), [sessions, today])
  const prev7 = useMemo(() => daySeries(sessions, 14, today).slice(0, 7), [sessions, today])
  const days30 = useMemo(() => daySeries(sessions, 30, today), [sessions, today])
  const weekSeconds = sumSeconds(last7)
  const prevSeconds = sumSeconds(prev7)
  const activeDays = last7.filter((day) => day.seconds > 0).length
  const active30 = days30.filter((day) => day.seconds > 0).length
  const bestDay = last7.reduce((best, day) => (day.seconds > best.seconds ? day : best), last7[0])
  const dailyAverage = activeDays > 0 ? Math.round(weekSeconds / activeDays) : 0
  const avgSession = sessions.length > 0 ? Math.round(allTime / sessions.length) : 0
  const delta =
    prevSeconds > 0 ? Math.round(((weekSeconds - prevSeconds) / prevSeconds) * 100) : null
  const deltaLabel =
    delta === null
      ? weekSeconds === 0
        ? 'No data yet'
        : 'Fresh start'
      : delta === 0
        ? 'Same as last week'
        : `${delta > 0 ? '+' : ''}${delta}% vs last week`

  const weekly = useMemo(() => weeklyBuckets(sessions, 8, today), [sessions, today])
  const split = useMemo(() => timeOfDaySplit(sessions, 30, today), [sessions, today])
  const splitTotal = sumSeconds(split)
  const tasks = useMemo(() => topTasks(sessions, 30, 5, today), [sessions, today])

  const maxDay = Math.max(1, ...last7.map((day) => day.seconds))
  const maxWeek = Math.max(1, ...weekly.map((week) => week.seconds))
  const maxTask = tasks[0]?.seconds ?? 1

  return (
    <div className="stats-panel">
      <p className="stats-lede">
        You have spent <strong>{formatHours(allTime)}</strong> in focused work. Every block counts,
        even the short ones.
      </p>

      <div className="stats-summary">
        <Tile label="Today" value={formatDuration(todayTotal.seconds)} hint={`${todayTotal.sessions} sessions`} />
        <Tile label="This week" value={formatDuration(weekSeconds)} hint="last 7 days" />
        <Tile label="Streak" value={`${streak}`} hint={streak === 1 ? 'day in a row' : 'days in a row'} />
        <Tile label="All time" value={formatHours(allTime)} hint={`${sessions.length} sessions`} />
      </div>

      <section className="analysis-block" aria-label="Weekly analysis">
        <div className="heatmap-head">
          <h3 className="section-title">Weekly analysis</h3>
          <span className="heatmap-note">Last 7 days</span>
        </div>

        <div className="analysis-card">
          <div className="analysis-top">
            <div>
              <p className="analysis-big">{formatDuration(weekSeconds)}</p>
              <p className="analysis-sub">Focused this week</p>
            </div>
            <span className={`analysis-delta${delta !== null && delta < 0 ? ' is-down' : ''}`}>
              {deltaLabel}
            </span>
          </div>

          <div className="bar-chart" role="img" aria-label="Focus time for each of the last 7 days">
            {last7.map((day) => {
              const height = day.seconds > 0 ? Math.max(5, Math.round((day.seconds / maxDay) * 100)) : 0
              const label =
                day.seconds > 0 ? formatDuration(day.seconds) : 'No focus'
              return (
                <div
                  key={day.key}
                  className={`bar-col${day.key === today ? ' is-today' : ''}`}
                  title={`${formatDayLong(day.key)} · ${label} · ${day.sessions} ${day.sessions === 1 ? 'session' : 'sessions'}`}
                >
                  <span className="bar-value">{day.seconds > 0 ? formatDuration(day.seconds) : ''}</span>
                  <span className="bar-track">
                    <span className="bar-fill" style={{ height: `${height}%` }} />
                  </span>
                  <span className="bar-label">{weekdayShort(day.key)}</span>
                </div>
              )
            })}
          </div>

          <div className="analysis-facts">
            <div>
              <span>Daily average</span>
              <strong>{dailyAverage > 0 ? formatDuration(dailyAverage) : '—'}</strong>
            </div>
            <div>
              <span>Best day</span>
              <strong>
                {bestDay && bestDay.seconds > 0
                  ? `${weekdayShort(bestDay.key)} · ${formatDuration(bestDay.seconds)}`
                  : '—'}
              </strong>
            </div>
            <div>
              <span>Avg session</span>
              <strong>{avgSession > 0 ? formatDuration(avgSession) : '—'}</strong>
            </div>
            <div>
              <span>Active days</span>
              <strong>{active30} of 30</strong>
            </div>
          </div>
        </div>
      </section>

      <div className="analysis-grid">
        <section className="analysis-block" aria-label="Weekly trend">
          <div className="heatmap-head">
            <h3 className="section-title">Weekly trend</h3>
            <span className="heatmap-note">Last 8 weeks</span>
          </div>
          <div className="analysis-card">
            <div
              className="bar-chart bar-chart-weeks"
              role="img"
              aria-label="Focus time for each of the last 8 weeks"
            >
              {weekly.map((week) => {
                const height =
                  week.seconds > 0 ? Math.max(5, Math.round((week.seconds / maxWeek) * 100)) : 0
                return (
                  <div
                    key={week.start}
                    className={`bar-col${week.current ? ' is-today' : ''}`}
                    title={`${weekLabel(week.start)} – ${weekLabel(week.end)} · ${week.seconds > 0 ? formatDuration(week.seconds) : 'No focus'} · ${week.sessions} ${week.sessions === 1 ? 'session' : 'sessions'}`}
                  >
                    <span className="bar-track">
                      <span className="bar-fill" style={{ height: `${height}%` }} />
                    </span>
                    <span className="bar-label">
                      {week.current ? 'Now' : weekLabel(week.start)}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="analysis-block" aria-label="Time of day">
          <div className="heatmap-head">
            <h3 className="section-title">When you focus</h3>
            <span className="heatmap-note">Last 30 days</span>
          </div>
          <div className="analysis-card">
            {splitTotal === 0 ? (
              <p className="analysis-empty">Finish a few sessions to see your best hours.</p>
            ) : (
              <>
                <div className="split-bar" aria-hidden="true">
                  {split.map((part) =>
                    part.seconds > 0 ? (
                      <span
                        key={part.part}
                        className={`split-seg is-${part.part}`}
                        style={{ width: `${(part.seconds / splitTotal) * 100}%` }}
                      />
                    ) : null,
                  )}
                </div>
                <ul className="split-legend">
                  {split.map((part) => (
                    <li key={part.part}>
                      <span className={`split-dot is-${part.part}`} aria-hidden="true" />
                      <span className="split-name">{PART_LABELS[part.part]}</span>
                      <span className="split-time">
                        {part.seconds > 0 ? formatDuration(part.seconds) : '—'}
                      </span>
                      <span className="split-pct">
                        {part.seconds > 0 ? `${Math.round((part.seconds / splitTotal) * 100)}%` : '0%'}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
      </div>

      <section className="analysis-block" aria-label="Where your time goes">
        <div className="heatmap-head">
          <h3 className="section-title">Where the time goes</h3>
          <span className="heatmap-note">Top tasks · 30 days</span>
        </div>
        <div className="analysis-card">
          {tasks.length === 0 ? (
            <p className="analysis-empty">
              Finish a session with a task active and it will show up here.
            </p>
          ) : (
            <ul className="task-bars">
              {tasks.map((task) => (
                <li key={task.title} className="task-bar-row">
                  <div className="task-bar-head">
                    <span className="task-bar-name">{task.title}</span>
                    <span className="task-bar-time">
                      {formatDuration(task.seconds)} · {task.sessions}{' '}
                      {task.sessions === 1 ? 'session' : 'sessions'}
                    </span>
                  </div>
                  <div className="task-bar-track" aria-hidden="true">
                    <span
                      className="task-bar-fill"
                      style={{ width: `${Math.max(3, Math.round((task.seconds / maxTask) * 100))}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <Heatmap sessions={sessions} today={today} />
      <HistoryList sessions={sessions} today={today} />
    </div>
  )
}
