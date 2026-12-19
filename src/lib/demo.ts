import { BALANCED_MIX, DEFAULT_PREFERENCES, uid } from './storage'
import { dayKey, parseDayKey, shiftDay } from './time'
import type { AppData, FocusSession, Task, ThemeId } from './types'

/**
 * Builds a realistic sample history for a student who also runs a
 * freelance business: study blocks, online classes, client work,
 * invoices and a little rest. Everything is relative to the day the
 * sample is loaded, so the streak, week totals and heatmap stay fresh.
 */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ Math.imul(t ^ (t >>> 15), t | 1), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const STUDY_TITLES = [
  'Operating Systems — lecture notes',
  'Operating Systems — problem set',
  'Data Structures — graph algorithms',
  'Data Structures — past paper questions',
  'Linear Algebra — eigenvalues practice',
  'Database Systems — SQL joins lab',
  'Computer Networks — subnetting practice',
  'Statistics — hypothesis testing',
  'Discrete Maths — proof worksheet',
  'Technical Writing — assignment draft',
  'Research: term paper sources',
]

const CLASS_TITLES = [
  'Online class — Financial Accounting',
  'Online class — Marketing Fundamentals',
  'Online class — Microeconomics',
  'Online class — Business Communication',
  'Recorded lecture — Software Engineering',
]

const CLIENT_TITLES = [
  'Client: Atlas Café — homepage redesign',
  'Client: Atlas Café — menu page',
  'Client: Bloom Studio — landing page',
  'Client: Bloom Studio — revisions',
  'Client: Zainab Bakery — product gallery',
  'Client: Horizon Gym — booking form',
  'Client call — project scope',
  'Reply to client — feedback notes',
]

const BUSINESS_TITLES = [
  'Send invoice — Atlas Café',
  'Send invoice — November client work',
  'Follow up — pending invoice',
  'Proposal: new logo project',
  'Upwork proposals — 3 sends',
  'Pricing page copy — own studio',
  'Revenue sheet — monthly update',
  'Plan next week — top 3 goals',
]

const LIFE_TITLES = ['Read 20 pages — Deep Work', 'Evening walk + reset', 'Plan tomorrow — top 3', 'Call home']

const TODAY_TASKS = [
  { title: 'Operating Systems — lecture + problem set', estimate: 2 },
  { title: 'Reply to client — feedback notes', estimate: 1 },
  { title: 'Client: Atlas Café — homepage redesign', estimate: 3 },
  { title: 'Send invoice — November client work', estimate: 1 },
  { title: 'Gym + 20 min walk', estimate: 1 },
]

const ACTIVE_TITLE = 'Client: Atlas Café — homepage redesign'

/** Today's finished blocks, oldest first. Matches the task list above. */
const TODAY_PLAN = [
  { title: 'Operating Systems — lecture + problem set', minutes: 25 },
  { title: 'Operating Systems — lecture + problem set', minutes: 25 },
  { title: 'Reply to client — feedback notes', minutes: 25 },
  { title: 'Client: Atlas Café — homepage redesign', minutes: 25 },
]

const DAYS_BACK = 118

function themeForDay(day: string, rng: () => number): ThemeId {
  const month = parseDayKey(day).getMonth()
  let theme: ThemeId
  if (month === 11 || month === 0 || month === 9) theme = 'cozy'
  else if (month === 10) theme = 'rainy'
  else if (month >= 2 && month <= 4) theme = 'sky'
  else theme = 'forest'
  if (rng() < 0.1) theme = theme === 'cozy' ? 'rainy' : 'cozy'
  return theme
}

function block(
  day: string,
  minutesFromMidnight: number,
  title: string,
  minutes: number,
  theme: ThemeId,
): FocusSession {
  const date = parseDayKey(day)
  const startedAt = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    0,
    Math.round(minutesFromMidnight),
  ).getTime()
  const seconds = minutes * 60
  return {
    id: uid(),
    date: day,
    startedAt,
    endedAt: startedAt + seconds * 1000,
    seconds,
    taskTitle: title,
    theme,
  }
}

function buildToday(now: number): FocusSession[] {
  const startOfDay = new Date(now)
  startOfDay.setHours(0, 0, 0, 0)
  let cursor = now - 6 * 60 * 1000
  const items: FocusSession[] = []
  for (let index = TODAY_PLAN.length - 1; index >= 0; index -= 1) {
    const item = TODAY_PLAN[index]
    const seconds = item.minutes * 60
    const endedAt = cursor
    const startedAt = endedAt - seconds * 1000
    if (startedAt >= startOfDay.getTime()) {
      items.unshift({
        id: uid(),
        date: dayKey(new Date(startedAt)),
        startedAt,
        endedAt,
        seconds,
        taskTitle: item.title,
        theme: 'cozy',
      })
    }
    cursor = startedAt - 7 * 60 * 1000
  }
  return items
}

function buildHistory(today: string, rng: () => number): FocusSession[] {
  const sessions: FocusSession[] = []
  const pick = <T,>(list: T[]): T => list[Math.floor(rng() * list.length)]
  const jitter = (min: number, max: number) => Math.floor(min + rng() * (max - min))

  for (let offset = -DAYS_BACK; offset <= -1; offset += 1) {
    const key = shiftDay(today, offset)
    const dow = parseDayKey(key).getDay()
    const weekend = dow === 0 || dow === 6
    const weekAgo = Math.floor(-offset / 7)
    const established = weekAgo < 8
    const streakZone = offset >= -11

    // A planned rest day right before the current streak, plus lighter
    // days earlier on.
    if (!streakZone) {
      if (offset === -12) continue
      if (weekend && rng() < 0.3) continue
      if (!weekend && rng() < 0.05) continue
      if (!established && rng() < 0.18) continue
    }

    const theme = themeForDay(key, rng)
    const slow = () => (rng() < 0.24 ? 50 : 25)
    const studyTitle = () => (rng() < 0.22 ? pick(CLASS_TITLES) : pick(STUDY_TITLES))
    const clientTitle = () => (rng() < 0.78 ? pick(CLIENT_TITLES) : pick(BUSINESS_TITLES))

    if (weekend) {
      const count = streakZone ? (rng() < 0.35 ? 2 : 1) : rng() < 0.5 ? 1 : rng() < 0.3 ? 0 : 1
      if (count >= 1) {
        const title = rng() < 0.55 ? pick(CLIENT_TITLES) : rng() < 0.6 ? pick(BUSINESS_TITLES) : pick(LIFE_TITLES)
        sessions.push(block(key, 10 * 60 + jitter(10, 70), title, slow(), theme))
      }
      if (count >= 2) {
        sessions.push(block(key, 17 * 60 + jitter(0, 50), pick(BUSINESS_TITLES), slow(), theme))
      }
      continue
    }

    let count: number
    if (!established) count = rng() < 0.45 ? 2 : 1
    else if (streakZone) count = rng() < 0.55 ? 3 : 2
    else count = rng() < 0.5 ? 3 : 2

    if (count === 1) {
      const title = rng() < 0.5 ? studyTitle() : clientTitle()
      sessions.push(block(key, 9 * 60 + jitter(0, 90), title, slow(), theme))
      continue
    }

    sessions.push(block(key, 7 * 60 + jitter(45, 80), studyTitle(), slow(), theme))

    if (count === 2) {
      sessions.push(block(key, 15 * 60 + jitter(5, 45), clientTitle(), slow(), theme))
      continue
    }

    sessions.push(block(key, 12 * 60 + jitter(40, 75), studyTitle(), slow(), theme))
    sessions.push(block(key, 15 * 60 + jitter(10, 50), clientTitle(), slow(), theme))

    if (count >= 4) {
      sessions.push(block(key, 19 * 60 + jitter(0, 70), pick(BUSINESS_TITLES), slow(), theme))
    }
  }
  return sessions
}

export function createDemoData(today: string = dayKey(), now: number = Date.now()): AppData {
  const rng = mulberry32(0x5eed)
  const todaySessions = buildToday(now)
  const sessions = [...buildHistory(today, rng), ...todaySessions].sort((a, b) => a.endedAt - b.endedAt)

  const counts = new Map<string, number>()
  for (const session of todaySessions) {
    const title = session.taskTitle ?? ''
    counts.set(title, (counts.get(title) ?? 0) + 1)
  }

  const startOfDay = new Date(now)
  startOfDay.setHours(0, 0, 0, 0)
  const todayTasks: Task[] = TODAY_TASKS.map((entry, index) => {
    const completed = Math.min(entry.estimate, counts.get(entry.title) ?? 0)
    return {
      id: uid(),
      title: entry.title,
      estimate: entry.estimate,
      completedSessions: completed,
      done: completed >= entry.estimate,
      createdAt: startOfDay.getTime() + (7 * 60 + index * 4) * 60 * 1000,
    }
  })

  const activeTask =
    todayTasks.find((task) => task.title === ACTIVE_TITLE && !task.done) ??
    todayTasks.find((task) => !task.done) ??
    null

  const focusSeconds = DEFAULT_PREFERENCES.focus * 60

  return {
    version: 1,
    preferences: {
      ...DEFAULT_PREFERENCES,
      theme: 'cozy',
      soundOn: true,
      masterVolume: 0.72,
      volumes: { ...BALANCED_MIX },
    },
    tasksByDay: { [today]: todayTasks },
    activeTaskByDay: { [today]: activeTask?.id ?? null },
    sessions,
    timer: {
      mode: 'focus',
      running: false,
      endsAt: null,
      remainingSec: focusSeconds,
      totalSec: focusSeconds,
      startedAt: null,
      cycleFocusCount: 2,
    },
  }
}
