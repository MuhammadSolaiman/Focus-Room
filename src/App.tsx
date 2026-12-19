import { useCallback, useEffect, useMemo, useState } from 'react'
import { CompleteCard } from './components/CompleteCard'
import { Header } from './components/Header'
import { Landing } from './components/Landing'
import {
  BarsIcon,
  ChartIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  TaskIcon,
} from './components/Icons'
import { RoomShell } from './components/RoomShell'
import { SettingsSheet } from './components/SettingsSheet'
import { Sheet } from './components/Sheet'
import { SoundPanel, SoundSwitch } from './components/SoundPanel'
import { StatsPanel } from './components/StatsPanel'
import { TaskPanel } from './components/TaskPanel'
import { TimerStage } from './components/TimerStage'
import { useAmbientAudio } from './hooks/useAmbientAudio'
import { usePersistentState } from './hooks/usePersistentState'
import { useShortcuts } from './hooks/useShortcuts'
import { useTimer } from './hooks/useTimer'
import { useToday } from './hooks/useToday'
import { parseBackup, serializeBackup } from './lib/storage'
import { themeById } from './lib/themes'
import { currentStreak, totalSeconds, totalsByDay } from './lib/stats'
import { dayKey, formatClock, formatDayLong, formatDuration, formatHours, shiftDay } from './lib/time'
import type { Preferences, ThemeId, TimerFinish, TimerSnapshot } from './lib/types'

type PanelId = 'tasks' | 'sounds' | 'stats' | 'settings'
type View = 'home' | 'room'
type RailId = 'tasks' | 'sounds'
type RailState = Record<RailId, boolean>

const RAIL_KEY = 'focus-room.rails.v1'

function loadRailState(): RailState {
  try {
    const raw = window.localStorage.getItem(RAIL_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RailState>
      return { tasks: parsed.tasks === true, sounds: parsed.sounds === true }
    }
  } catch {
    // Ignore a damaged value.
  }
  return { tasks: false, sounds: false }
}

export default function App() {
  const { data, dispatch } = usePersistentState()
  const today = useToday()
  const [panel, setPanel] = useState<PanelId | null>(null)
  const [finish, setFinish] = useState<TimerFinish | null>(null)
  const [minimized, setMinimized] = useState<RailState>(loadRailState)
  const [view, setView] = useState<View>(() =>
    window.location.hash.startsWith('#room') ? 'room' : 'home',
  )
  const [systemReduced, setSystemReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(RAIL_KEY, JSON.stringify(minimized))
    } catch {
      // Storage can be full or blocked. The state still works in this tab.
    }
  }, [minimized])

  const toggleRail = useCallback((id: RailId) => {
    setMinimized((state) => ({ ...state, [id]: !state[id] }))
  }, [])

  const { preferences } = data
  const room = themeById(preferences.theme)
  const tasks = useMemo(() => data.tasksByDay[today] ?? [], [data.tasksByDay, today])
  const activeId = data.activeTaskByDay[today] ?? null
  const activeTask = useMemo(
    () => tasks.find((task) => task.id === activeId && !task.done) ?? null,
    [activeId, tasks],
  )

  const totals = useMemo(() => totalsByDay(data.sessions), [data.sessions])
  const todayTotal = totals[today] ?? { seconds: 0, sessions: 0 }
  const streak = currentStreak(totals, today)
  const allTime = totalSeconds(data.sessions)

  const setPreference = useCallback(
    (patch: Partial<Preferences>) => {
      dispatch({ type: 'preferences', patch })
    },
    [dispatch],
  )
  const setTheme = useCallback(
    (theme: ThemeId) => {
      setPreference({ theme })
    },
    [setPreference],
  )
  const setTimer = useCallback(
    (timer: TimerSnapshot) => {
      dispatch({ type: 'timer', timer })
    },
    [dispatch],
  )

  const openRoom = useCallback(
    (nextTheme?: ThemeId) => {
      if (nextTheme) setTheme(nextTheme)
      setPanel(null)
      setFinish(null)
      if (window.location.hash === '#room') setView('room')
      else window.location.hash = '#room'
    },
    [setTheme],
  )

  const openHome = useCallback(() => {
    setPanel(null)
    setFinish(null)
    if (window.location.hash === '#home') setView('home')
    else window.location.hash = '#home'
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const audio = useAmbientAudio(preferences, setPreference)
  const { chime } = audio

  const recordSession = useCallback(
    (seconds: number, startedAt: number, endedAt: number) => {
      dispatch({
        type: 'recordSession',
        day: today,
        taskId: activeTask?.id ?? null,
        taskTitle: activeTask?.title ?? null,
        seconds,
        startedAt,
        endedAt,
        theme: preferences.theme,
      })
    },
    [activeTask, dispatch, preferences.theme, today],
  )

  const onChime = useCallback(() => {
    if (preferences.chime) chime()
  }, [chime, preferences.chime])

  const onFinish = useCallback((next: TimerFinish) => {
    setFinish(next)
  }, [])

  const timer = useTimer({
    timer: data.timer,
    preferences,
    update: setTimer,
    onFocusComplete: recordSession,
    onChime,
    onFinish,
  })

  const closePanel = useCallback(() => setPanel(null), [])

  const reduced = preferences.reduceMotion || systemReduced

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme
    document.documentElement.style.colorScheme = themeById(preferences.theme).dark ? 'dark' : 'light'
  }, [preferences.theme])

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduced)
  }, [reduced])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setSystemReduced(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const onHash = () => setView(window.location.hash.startsWith('#room') ? 'room' : 'home')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [view])

  const titleSeconds = Math.ceil(timer.remaining)
  useEffect(() => {
    if (view === 'home') {
      document.title = 'Focus Room · A quiet place for deep work'
      return
    }
    document.title = timer.running ? `${formatClock(titleSeconds)} · Focus Room` : 'Focus Room'
  }, [view, timer.running, titleSeconds])

  useShortcuts({
    onToggle: () => (timer.running ? timer.pause() : timer.start()),
    onReset: timer.reset,
    onSkip: timer.skip,
    onTheme: setTheme,
    enabled: view === 'room' && panel === null && finish === null,
  })

  const addTask = (title: string, estimate: number) =>
    dispatch({ type: 'addTask', day: today, title, estimate })
  const toggleTask = (id: string) => dispatch({ type: 'toggleTask', day: today, id })
  const deleteTask = (id: string) => dispatch({ type: 'deleteTask', day: today, id })
  const setActiveTask = (id: string) => dispatch({ type: 'setActiveTask', day: today, id })

  const yesterday = shiftDay(today, -1)
  const canCarry = useMemo(
    () => (data.tasksByDay[yesterday] ?? []).some((task) => !task.done),
    [data.tasksByDay, yesterday],
  )
  const carryTasks = () => dispatch({ type: 'carryTasks', from: yesterday, to: today })

  const exportBackup = () => {
    const blob = new Blob([serializeBackup(data)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `focus-room-${dayKey()}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const importBackup = async (file: File): Promise<string | null> => {
    try {
      const text = await file.text()
      dispatch({ type: 'import', data: parseBackup(text) })
      return null
    } catch (error) {
      return error instanceof Error ? error.message : 'That file could not be read.'
    }
  }

  const resetData = () => {
    dispatch({ type: 'reset' })
    setPanel(null)
    setFinish(null)
  }

  const startNext = () => {
    timer.start()
    setFinish(null)
  }

  if (view === 'home') {
    return (
      <Landing
        theme={preferences.theme}
        animated={!reduced}
        onTheme={setTheme}
        onEnter={() => openRoom()}
        onEnterRoom={openRoom}
      />
    )
  }

  const taskPanelProps = {
    day: today,
    tasks,
    activeId: activeTask?.id ?? null,
    canCarry,
    onAdd: addTask,
    onToggle: toggleTask,
    onDelete: deleteTask,
    onSetActive: setActiveTask,
    onCarry: carryTasks,
  }

  return (
    <>
      <RoomShell theme={preferences.theme} animated={!reduced}>
        <Header
          theme={preferences.theme}
          room={room}
          onTheme={setTheme}
          soundOn={preferences.soundOn}
          onToggleSound={audio.toggleSound}
          onOpenTasks={() => setPanel('tasks')}
          onOpenSounds={() => setPanel('sounds')}
          onOpenStats={() => setPanel('stats')}
          onOpenSettings={() => setPanel('settings')}
          onHome={openHome}
        />

        <main
          className={`room-main${minimized.tasks ? ' is-tasks-min' : ''}${minimized.sounds ? ' is-sounds-min' : ''}`}
        >
          <aside className={`rail rail-tasks${minimized.tasks ? ' is-min' : ''}`}>
            {minimized.tasks ? (
              <button
                type="button"
                className="rail-restore"
                onClick={() => toggleRail('tasks')}
                aria-label="Open the tasks panel"
                aria-expanded={false}
                title="Open tasks"
              >
                <ChevronRightIcon className="h-[14px] w-[14px]" />
                <TaskIcon className="h-[18px] w-[18px]" />
                <span className="rail-restore-label">Tasks</span>
              </button>
            ) : (
              <TaskPanel
                {...taskPanelProps}
                className="rail-panel"
                onMinimize={() => toggleRail('tasks')}
                minimizeSide="left"
              />
            )}
          </aside>

          <TimerStage
            mode={timer.mode}
            running={timer.running}
            remaining={timer.remaining}
            totalSec={timer.totalSec}
            progress={timer.progress}
            cycleFocusCount={timer.cycleFocusCount}
            longBreakEvery={preferences.longBreakEvery}
            activeTaskTitle={activeTask?.title ?? null}
            onStart={timer.start}
            onPause={timer.pause}
            onReset={timer.reset}
            onSkip={timer.skip}
            onSelectMode={timer.selectMode}
            onOpenTasks={() => setPanel('tasks')}
          />

          <aside className={`rail rail-sound${minimized.sounds ? ' is-min' : ''}`}>
            {minimized.sounds ? (
              <button
                type="button"
                className="rail-restore"
                onClick={() => toggleRail('sounds')}
                aria-label="Open the sound panel"
                aria-expanded={false}
                title="Open sound"
              >
                <ChevronLeftIcon className="h-[14px] w-[14px]" />
                <BarsIcon className="h-[18px] w-[18px]" />
                <span className="rail-restore-label">Sound</span>
              </button>
            ) : (
              <SoundPanel
                volumes={preferences.volumes}
                soundOn={preferences.soundOn}
                onToggleSound={audio.toggleSound}
                onToggle={audio.toggleChannel}
                onVolume={audio.setChannelVolume}
                onMix={audio.applyMix}
                audioError={audio.audioError}
                className="rail-panel"
                onMinimize={() => toggleRail('sounds')}
                minimizeSide="right"
              />
            )}
          </aside>
        </main>

        <footer className="room-footer">
          <button type="button" className="footer-stats" onClick={() => setPanel('stats')}>
            <span>
              <strong>{formatDuration(todayTotal.seconds)}</strong> today
            </span>
            <span className="footer-sep" aria-hidden="true" />
            <span>
              <strong>{todayTotal.sessions}</strong> sessions
            </span>
            <span className="footer-sep" aria-hidden="true" />
            <span>
              <strong>{streak}</strong> day streak
            </span>
            <span className="footer-sep" aria-hidden="true" />
            <span>
              <strong>{formatHours(allTime)}</strong> all time
            </span>
          </button>
          <p className="footer-note">{room.tagline}</p>
        </footer>

        <nav className="dock" aria-label="Panels">
          <button
            type="button"
            className={panel === null ? 'is-active' : ''}
            onClick={() => setPanel(null)}
          >
            <ClockIcon className="h-[21px] w-[21px]" />
            <span>Focus</span>
          </button>
          <button
            type="button"
            className={panel === 'tasks' ? 'is-active' : ''}
            onClick={() => setPanel('tasks')}
          >
            <TaskIcon className="h-[21px] w-[21px]" />
            <span>Tasks</span>
          </button>
          <button
            type="button"
            className={panel === 'sounds' ? 'is-active' : ''}
            onClick={() => setPanel('sounds')}
          >
            <BarsIcon className="h-[21px] w-[21px]" />
            <span>Sounds</span>
          </button>
          <button
            type="button"
            className={panel === 'stats' ? 'is-active' : ''}
            onClick={() => setPanel('stats')}
          >
            <ChartIcon className="h-[21px] w-[21px]" />
            <span>Stats</span>
          </button>
        </nav>
      </RoomShell>

      <CompleteCard finish={finish} onClose={() => setFinish(null)} onStartNext={startNext} />

      <Sheet
        open={panel === 'tasks'}
        onClose={closePanel}
        title={formatDayLong(today)}
        eyebrow="Today's tasks"
        side="bottom"
        className="sheet-tasks"
      >
        <TaskPanel {...taskPanelProps} showHead={false} className="panel-embedded" />
      </Sheet>

      <Sheet
        open={panel === 'sounds'}
        onClose={closePanel}
        title="Soundscape"
        eyebrow="Set the air"
        side="bottom"
        className="sheet-sounds"
        actions={<SoundSwitch soundOn={preferences.soundOn} onToggleSound={audio.toggleSound} />}
      >
        <SoundPanel
          volumes={preferences.volumes}
          soundOn={preferences.soundOn}
          onToggleSound={audio.toggleSound}
          onToggle={audio.toggleChannel}
          onVolume={audio.setChannelVolume}
          onMix={audio.applyMix}
          audioError={audio.audioError}
          showHead={false}
          className="panel-embedded"
        />
      </Sheet>

      <Sheet
        open={panel === 'stats'}
        onClose={closePanel}
        title="Your rhythm"
        eyebrow="Focus, over time"
        side="center"
        className="sheet-stats"
      >
        <StatsPanel sessions={data.sessions} today={today} />
      </Sheet>

      <Sheet
        open={panel === 'settings'}
        onClose={closePanel}
        title="Settings"
        eyebrow="Shape the room"
        side="right"
      >
        <SettingsSheet
          preferences={preferences}
          onChange={setPreference}
          onTheme={setTheme}
          onExport={exportBackup}
          onImport={importBackup}
          onReset={resetData}
        />
      </Sheet>
    </>
  )
}
