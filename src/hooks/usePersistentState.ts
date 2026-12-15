import { useEffect, useReducer } from 'react'
import type { AppData, FocusSession, Preferences, Task, ThemeId, TimerSnapshot } from '../lib/types'
import {
  createDefaultData,
  loadData,
  saveData,
  sanitizeData,
  STORAGE_KEY,
  uid,
} from '../lib/storage'

export type AppAction =
  | { type: 'hydrate'; data: AppData }
  | { type: 'preferences'; patch: Partial<Preferences> }
  | { type: 'timer'; timer: TimerSnapshot }
  | { type: 'addTask'; day: string; title: string; estimate: number }
  | { type: 'toggleTask'; day: string; id: string }
  | { type: 'deleteTask'; day: string; id: string }
  | { type: 'setActiveTask'; day: string; id: string | null }
  | { type: 'carryTasks'; from: string; to: string }
  | {
      type: 'recordSession'
      day: string
      taskId: string | null
      taskTitle: string | null
      seconds: number
      startedAt: number
      endedAt: number
      theme: ThemeId
    }
  | { type: 'import'; data: AppData }
  | { type: 'reset' }

function updateDayTasks(
  tasksByDay: Record<string, Task[]>,
  day: string,
  update: (tasks: Task[]) => Task[],
): Record<string, Task[]> {
  return { ...tasksByDay, [day]: update(tasksByDay[day] ?? []) }
}

function reducer(state: AppData, action: AppAction): AppData {
  switch (action.type) {
    case 'hydrate':
      return action.data

    case 'preferences':
      return {
        ...state,
        preferences: {
          ...state.preferences,
          ...action.patch,
          volumes: action.patch.volumes ?? state.preferences.volumes,
        },
      }

    case 'timer':
      return { ...state, timer: action.timer }

    case 'addTask': {
      const title = action.title.trim()
      if (!title) return state
      const task: Task = {
        id: uid(),
        title,
        estimate: Math.min(4, Math.max(1, Math.round(action.estimate))),
        completedSessions: 0,
        done: false,
        createdAt: Date.now(),
      }
      return {
        ...state,
        tasksByDay: updateDayTasks(state.tasksByDay, action.day, (tasks) => [...tasks, task]),
        activeTaskByDay: {
          ...state.activeTaskByDay,
          [action.day]: state.activeTaskByDay[action.day] ?? task.id,
        },
      }
    }

    case 'toggleTask': {
      const tasks = state.tasksByDay[action.day] ?? []
      const target = tasks.find((task) => task.id === action.id)
      if (!target) return state
      const nextDone = !target.done
      return {
        ...state,
        tasksByDay: updateDayTasks(state.tasksByDay, action.day, (list) =>
          list.map((task) => (task.id === action.id ? { ...task, done: nextDone } : task)),
        ),
        activeTaskByDay:
          nextDone && state.activeTaskByDay[action.day] === action.id
            ? { ...state.activeTaskByDay, [action.day]: null }
            : state.activeTaskByDay,
      }
    }

    case 'deleteTask':
      return {
        ...state,
        tasksByDay: updateDayTasks(state.tasksByDay, action.day, (tasks) =>
          tasks.filter((task) => task.id !== action.id),
        ),
        activeTaskByDay:
          state.activeTaskByDay[action.day] === action.id
            ? { ...state.activeTaskByDay, [action.day]: null }
            : state.activeTaskByDay,
      }

    case 'setActiveTask':
      return {
        ...state,
        activeTaskByDay: { ...state.activeTaskByDay, [action.day]: action.id },
      }

    case 'carryTasks': {
      const source = state.tasksByDay[action.from] ?? []
      const existing = state.tasksByDay[action.to] ?? []
      const titles = new Set(existing.map((task) => task.title.toLowerCase()))
      const carried = source
        .filter((task) => !task.done && !titles.has(task.title.toLowerCase()))
        .map<Task>((task) => ({
          ...task,
          id: uid(),
          completedSessions: 0,
          createdAt: Date.now(),
        }))
      if (carried.length === 0) return state
      return {
        ...state,
        tasksByDay: { ...state.tasksByDay, [action.to]: [...existing, ...carried] },
      }
    }

    case 'recordSession': {
      const session: FocusSession = {
        id: uid(),
        date: action.day,
        startedAt: action.startedAt,
        endedAt: action.endedAt,
        seconds: Math.round(action.seconds),
        taskTitle: action.taskTitle,
        theme: action.theme,
      }
      const tasks = state.tasksByDay[action.day] ?? []
      const hasTask = tasks.some((task) => task.id === action.taskId)
      return {
        ...state,
        sessions: [...state.sessions, session].slice(-5000),
        tasksByDay: hasTask
          ? updateDayTasks(state.tasksByDay, action.day, (list) =>
              list.map((task) =>
                task.id === action.taskId
                  ? { ...task, completedSessions: task.completedSessions + 1 }
                  : task,
              ),
            )
          : state.tasksByDay,
      }
    }

    case 'import':
      return action.data

    case 'reset':
      return createDefaultData()

    default:
      return state
  }
}

export function usePersistentState() {
  const [data, dispatch] = useReducer(reducer, undefined, loadData)

  useEffect(() => {
    const timer = window.setTimeout(() => saveData(data), 160)
    return () => window.clearTimeout(timer)
  }, [data])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return
      try {
        dispatch({ type: 'hydrate', data: sanitizeData(JSON.parse(event.newValue)) })
      } catch {
        // Ignore a damaged value from another tab.
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return { data, dispatch }
}
