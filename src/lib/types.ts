export const THEME_IDS = ['cozy', 'rainy', 'forest', 'minimal', 'sky'] as const
export type ThemeId = (typeof THEME_IDS)[number]

export const MODES = ['focus', 'short', 'long'] as const
export type Mode = (typeof MODES)[number]

export const SOUND_IDS = ['rain', 'stream', 'forest', 'fire', 'cafe', 'waves', 'pad', 'brown'] as const
export type SoundId = (typeof SOUND_IDS)[number]

export interface Task {
  id: string
  title: string
  estimate: number
  completedSessions: number
  done: boolean
  createdAt: number
}

export interface FocusSession {
  id: string
  date: string
  startedAt: number
  endedAt: number
  seconds: number
  taskTitle: string | null
  theme: ThemeId
}

export interface Preferences {
  theme: ThemeId
  focus: number
  short: number
  long: number
  longBreakEvery: number
  autoStartBreaks: boolean
  autoStartFocus: boolean
  chime: boolean
  reduceMotion: boolean
  soundOn: boolean
  masterVolume: number
  volumes: Record<SoundId, number>
}

export interface TimerSnapshot {
  mode: Mode
  running: boolean
  endsAt: number | null
  remainingSec: number
  totalSec: number
  startedAt: number | null
  cycleFocusCount: number
}

export interface TimerFinish {
  mode: Mode
  nextMode: Mode
  nextSeconds: number
  seconds: number
  autoStarted: boolean
}

export interface AppData {
  version: 1
  preferences: Preferences
  tasksByDay: Record<string, Task[]>
  activeTaskByDay: Record<string, string | null>
  sessions: FocusSession[]
  timer: TimerSnapshot
}

export type TasksByDay = Record<string, Task[]>
