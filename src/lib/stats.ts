import type { FocusSession } from './types'
import { dayKey, parseDayKey, shiftDay, startOfWeek } from './time'

export interface DayTotal {
  seconds: number
  sessions: number
}

export type TotalsByDay = Record<string, DayTotal>

export function totalsByDay(sessions: FocusSession[]): TotalsByDay {
  return sessions.reduce<TotalsByDay>((acc, session) => {
    const current = acc[session.date] ?? { seconds: 0, sessions: 0 }
    acc[session.date] = {
      seconds: current.seconds + session.seconds,
      sessions: current.sessions + 1,
    }
    return acc
  }, {})
}

export function currentStreak(totals: TotalsByDay, today: string = dayKey()): number {
  let streak = 0
  let cursor = totals[today]?.sessions ? today : shiftDay(today, -1)
  while ((totals[cursor]?.sessions ?? 0) > 0) {
    streak += 1
    cursor = shiftDay(cursor, -1)
  }
  return streak
}

export function totalSeconds(sessions: FocusSession[]): number {
  return sessions.reduce((sum, session) => sum + session.seconds, 0)
}

export interface HeatCell {
  key: string
  future: boolean
  today: boolean
}

/** Weeks start on Monday. The last column is the current week. */
export function buildHeatmap(weeks: number, today: string = dayKey()): HeatCell[][] {
  const start = shiftDay(startOfWeek(today), -(weeks - 1) * 7)
  return Array.from({ length: weeks }, (_, weekIndex) =>
    Array.from({ length: 7 }, (_, dayIndex) => {
      const key = shiftDay(start, weekIndex * 7 + dayIndex)
      return {
        key,
        future: parseDayKey(key) > parseDayKey(today),
        today: key === today,
      }
    }),
  )
}

export function heatLevel(seconds: number): 0 | 1 | 2 | 3 | 4 {
  if (seconds <= 0) return 0
  const minutes = seconds / 60
  if (minutes < 20) return 1
  if (minutes < 50) return 2
  if (minutes < 90) return 3
  return 4
}

export interface DayGroup {
  day: string
  seconds: number
  sessions: FocusSession[]
}

export function groupSessionsByDay(sessions: FocusSession[], days: number, today: string = dayKey()): DayGroup[] {
  const earliest = shiftDay(today, -(days - 1))
  const groups = new Map<string, FocusSession[]>()
  for (const session of sessions) {
    if (session.date < earliest) continue
    const list = groups.get(session.date) ?? []
    list.push(session)
    groups.set(session.date, list)
  }
  return Array.from(groups.entries())
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([day, items]) => ({
      day,
      seconds: items.reduce((sum, item) => sum + item.seconds, 0),
      sessions: [...items].sort((a, b) => b.endedAt - a.endedAt),
    }))
}
