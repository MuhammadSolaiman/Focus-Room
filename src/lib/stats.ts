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

export interface DaySummary {
  key: string
  seconds: number
  sessions: number
}

/** Focus totals for each of the last `days` days, oldest first. */
export function daySeries(sessions: FocusSession[], days: number, today: string = dayKey()): DaySummary[] {
  const totals = totalsByDay(sessions)
  return Array.from({ length: days }, (_, index) => {
    const key = shiftDay(today, -(days - 1 - index))
    const total = totals[key]
    return { key, seconds: total?.seconds ?? 0, sessions: total?.sessions ?? 0 }
  })
}

export interface WeekBucket {
  start: string
  end: string
  seconds: number
  sessions: number
  current: boolean
}

/** Monday-to-Sunday totals for the last `weeks` weeks, oldest first. */
export function weeklyBuckets(sessions: FocusSession[], weeks: number, today: string = dayKey()): WeekBucket[] {
  const totals = totalsByDay(sessions)
  const currentStart = startOfWeek(today)
  return Array.from({ length: weeks }, (_, index) => {
    const start = shiftDay(currentStart, -(weeks - 1 - index) * 7)
    const end = shiftDay(start, 6)
    let seconds = 0
    let count = 0
    for (let step = 0; step < 7; step += 1) {
      const total = totals[shiftDay(start, step)]
      if (!total) continue
      seconds += total.seconds
      count += total.sessions
    }
    return { start, end, seconds, sessions: count, current: start === currentStart }
  })
}

export type DayPart = 'morning' | 'afternoon' | 'evening'

export interface PartSplit {
  part: DayPart
  seconds: number
  sessions: number
}

/** Focus split by the hour a session started, over the last `days` days. */
export function timeOfDaySplit(sessions: FocusSession[], days: number, today: string = dayKey()): PartSplit[] {
  const earliest = shiftDay(today, -(days - 1))
  const parts: Record<DayPart, PartSplit> = {
    morning: { part: 'morning', seconds: 0, sessions: 0 },
    afternoon: { part: 'afternoon', seconds: 0, sessions: 0 },
    evening: { part: 'evening', seconds: 0, sessions: 0 },
  }
  for (const session of sessions) {
    if (session.date < earliest || session.date > today) continue
    const hour = new Date(session.startedAt).getHours()
    const part: DayPart = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
    parts[part].seconds += session.seconds
    parts[part].sessions += 1
  }
  return [parts.morning, parts.afternoon, parts.evening]
}

export interface TaskTotal {
  title: string
  seconds: number
  sessions: number
}

/** The tasks with the most focus time over the last `days` days. */
export function topTasks(sessions: FocusSession[], days: number, limit: number, today: string = dayKey()): TaskTotal[] {
  const earliest = shiftDay(today, -(days - 1))
  const grouped = new Map<string, TaskTotal>()
  for (const session of sessions) {
    if (session.date < earliest || session.date > today) continue
    const title = session.taskTitle ?? 'Free focus'
    const current = grouped.get(title) ?? { title, seconds: 0, sessions: 0 }
    current.seconds += session.seconds
    current.sessions += 1
    grouped.set(title, current)
  }
  return Array.from(grouped.values())
    .sort((a, b) => b.seconds - a.seconds)
    .slice(0, limit)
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
