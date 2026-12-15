import {
  MODES,
  SOUND_IDS,
  THEME_IDS,
  type AppData,
  type FocusSession,
  type Mode,
  type Preferences,
  type SoundId,
  type Task,
  type ThemeId,
  type TimerSnapshot,
} from './types'

export const STORAGE_KEY = 'focus-room.v1'

const DEFAULT_VOLUMES: Record<SoundId, number> = {
  rain: 0.45,
  stream: 0,
  forest: 0,
  fire: 0,
  cafe: 0,
  waves: 0,
  pad: 0,
  brown: 0,
}

/**
 * A balanced blend that most people find calm. The "Mix it for me"
 * button applies this so nobody has to set eight sliders by hand.
 */
export const BALANCED_MIX: Record<SoundId, number> = {
  rain: 0.3,
  stream: 0,
  forest: 0.18,
  fire: 0,
  cafe: 0,
  waves: 0.22,
  pad: 0.26,
  brown: 0.12,
}

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'cozy',
  focus: 25,
  short: 5,
  long: 15,
  longBreakEvery: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  chime: true,
  reduceMotion: false,
  soundOn: false,
  masterVolume: 0.8,
  volumes: { ...DEFAULT_VOLUMES },
}

const SESSION_CAP = 5000
const TASK_TITLE_MAX = 160

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function boolOr(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

function themeOr(value: unknown, fallback: ThemeId): ThemeId {
  return THEME_IDS.includes(value as ThemeId) ? (value as ThemeId) : fallback
}

function modeOr(value: unknown, fallback: Mode): Mode {
  return MODES.includes(value as Mode) ? (value as Mode) : fallback
}

function dayOrNull(value: unknown): string | null {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function sanitizePreferences(raw: unknown): Preferences {
  const source = isRecord(raw) ? raw : {}
  const rawVolumes = isRecord(source.volumes) ? source.volumes : {}
  const volumes = SOUND_IDS.reduce<Record<SoundId, number>>((acc, id) => {
    acc[id] = clamp(numberOr(rawVolumes[id], DEFAULT_VOLUMES[id]), 0, 1)
    return acc
  }, {} as Record<SoundId, number>)

  return {
    theme: themeOr(source.theme, DEFAULT_PREFERENCES.theme),
    focus: Math.round(clamp(numberOr(source.focus, DEFAULT_PREFERENCES.focus), 5, 90)),
    short: Math.round(clamp(numberOr(source.short, DEFAULT_PREFERENCES.short), 1, 30)),
    long: Math.round(clamp(numberOr(source.long, DEFAULT_PREFERENCES.long), 5, 60)),
    longBreakEvery: Math.round(
      clamp(numberOr(source.longBreakEvery, DEFAULT_PREFERENCES.longBreakEvery), 2, 8),
    ),
    autoStartBreaks: boolOr(source.autoStartBreaks, DEFAULT_PREFERENCES.autoStartBreaks),
    autoStartFocus: boolOr(source.autoStartFocus, DEFAULT_PREFERENCES.autoStartFocus),
    chime: boolOr(source.chime, DEFAULT_PREFERENCES.chime),
    reduceMotion: boolOr(source.reduceMotion, DEFAULT_PREFERENCES.reduceMotion),
    soundOn: boolOr(source.soundOn, DEFAULT_PREFERENCES.soundOn),
    masterVolume: clamp(numberOr(source.masterVolume, DEFAULT_PREFERENCES.masterVolume), 0, 1),
    volumes,
  }
}

function sanitizeTask(raw: unknown): Task | null {
  if (!isRecord(raw)) return null
  const title = stringOr(raw.title, '').trim().slice(0, TASK_TITLE_MAX)
  if (!title) return null
  return {
    id: stringOr(raw.id, uid()),
    title,
    estimate: Math.round(clamp(numberOr(raw.estimate, 1), 1, 4)),
    completedSessions: Math.round(clamp(numberOr(raw.completedSessions, 0), 0, 99)),
    done: boolOr(raw.done, false),
    createdAt: numberOr(raw.createdAt, Date.now()),
  }
}

function sanitizeTasksByDay(raw: unknown): Record<string, Task[]> {
  if (!isRecord(raw)) return {}
  const result: Record<string, Task[]> = {}
  for (const [day, value] of Object.entries(raw)) {
    if (!dayOrNull(day) || !Array.isArray(value)) continue
    const tasks = value
      .map(sanitizeTask)
      .filter((task): task is Task => task !== null)
      .slice(0, 200)
    if (tasks.length > 0) result[day] = tasks
  }
  return result
}

function sanitizeActiveTasks(raw: unknown): Record<string, string | null> {
  if (!isRecord(raw)) return {}
  const result: Record<string, string | null> = {}
  for (const [day, value] of Object.entries(raw)) {
    if (!dayOrNull(day)) continue
    result[day] = typeof value === 'string' ? value : null
  }
  return result
}

function sanitizeSessions(raw: unknown): FocusSession[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((entry): FocusSession | null => {
      if (!isRecord(entry)) return null
      const endedAt = numberOr(entry.endedAt, 0)
      const seconds = numberOr(entry.seconds, 0)
      if (endedAt <= 0 || seconds <= 0) return null
      return {
        id: stringOr(entry.id, uid()),
        date: dayOrNull(entry.date) ?? new Date(endedAt).toISOString().slice(0, 10),
        startedAt: numberOr(entry.startedAt, endedAt - seconds * 1000),
        endedAt,
        seconds: Math.round(clamp(seconds, 1, 60 * 60 * 6)),
        taskTitle: typeof entry.taskTitle === 'string' ? entry.taskTitle.slice(0, TASK_TITLE_MAX) : null,
        theme: themeOr(entry.theme, 'cozy'),
      }
    })
    .filter((session): session is FocusSession => session !== null)
    .slice(-SESSION_CAP)
}

function sanitizeTimer(raw: unknown, preferences: Preferences): TimerSnapshot {
  const source = isRecord(raw) ? raw : {}
  const mode = modeOr(source.mode, 'focus')
  const fallbackSeconds = preferences[mode] * 60
  const totalSec = Math.round(clamp(numberOr(source.totalSec, fallbackSeconds), 30, 60 * 60 * 3))
  const remainingSec = Math.round(clamp(numberOr(source.remainingSec, totalSec), 0, totalSec))
  const running = boolOr(source.running, false) && typeof source.endsAt === 'number'
  return {
    mode,
    running,
    endsAt: running ? numberOr(source.endsAt, Date.now() + remainingSec * 1000) : null,
    remainingSec,
    totalSec,
    startedAt: typeof source.startedAt === 'number' ? source.startedAt : null,
    cycleFocusCount: Math.round(
      clamp(numberOr(source.cycleFocusCount, 0), 0, preferences.longBreakEvery),
    ),
  }
}

export function createDefaultData(): AppData {
  const preferences: Preferences = { ...DEFAULT_PREFERENCES, volumes: { ...DEFAULT_VOLUMES } }
  const seconds = preferences.focus * 60
  return {
    version: 1,
    preferences,
    tasksByDay: {},
    activeTaskByDay: {},
    sessions: [],
    timer: {
      mode: 'focus',
      running: false,
      endsAt: null,
      remainingSec: seconds,
      totalSec: seconds,
      startedAt: null,
      cycleFocusCount: 0,
    },
  }
}

export function sanitizeData(raw: unknown): AppData {
  const source = isRecord(raw) ? raw : {}
  const preferences = sanitizePreferences(source.preferences)
  const sessions = sanitizeSessions(source.sessions)
  const tasksByDay = sanitizeTasksByDay(source.tasksByDay)
  const activeTaskByDay = sanitizeActiveTasks(source.activeTaskByDay)

  for (const day of Object.keys(activeTaskByDay)) {
    const active = activeTaskByDay[day]
    if (active && !(tasksByDay[day] ?? []).some((task) => task.id === active)) {
      activeTaskByDay[day] = null
    }
  }

  return {
    version: 1,
    preferences,
    tasksByDay,
    activeTaskByDay,
    sessions,
    timer: sanitizeTimer(source.timer, preferences),
  }
}

export function loadData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultData()
    return sanitizeData(JSON.parse(raw))
  } catch {
    return createDefaultData()
  }
}

export function saveData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage can be full or blocked; the app keeps working in memory.
  }
}

export function serializeBackup(data: AppData): string {
  return JSON.stringify({ ...data, exportedAt: new Date().toISOString() }, null, 2)
}

export function parseBackup(text: string): AppData {
  const raw: unknown = JSON.parse(text)
  if (!isRecord(raw)) throw new Error('This file is not a Focus Room backup.')
  return sanitizeData(raw)
}
