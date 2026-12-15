import { useMemo } from 'react'
import { currentStreak, totalSeconds, totalsByDay } from '../lib/stats'
import { formatDuration, formatHours } from '../lib/time'
import type { FocusSession } from '../lib/types'
import { Heatmap } from './Heatmap'
import { HistoryList } from './HistoryList'

interface StatsPanelProps {
  sessions: FocusSession[]
  today: string
}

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
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 6)
  const weekSeconds = sessions
    .filter((session) => session.date >= weekStart.toISOString().slice(0, 10))
    .reduce((sum, session) => sum + session.seconds, 0)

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

      <Heatmap sessions={sessions} today={today} />
      <HistoryList sessions={sessions} today={today} />
    </div>
  )
}
