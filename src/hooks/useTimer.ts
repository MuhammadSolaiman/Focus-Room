import { useCallback, useEffect, useRef, useState } from 'react'
import type { Mode, Preferences, TimerFinish, TimerSnapshot } from '../lib/types'

interface UseTimerArgs {
  timer: TimerSnapshot
  preferences: Preferences
  update: (timer: TimerSnapshot) => void
  onFocusComplete: (seconds: number, startedAt: number, endedAt: number) => void
  onChime: () => void
  onFinish: (finish: TimerFinish) => void
}

export function useTimer({
  timer,
  preferences,
  update,
  onFocusComplete,
  onChime,
  onFinish,
}: UseTimerArgs) {
  const [now, setNow] = useState(() => Date.now())
  const firedFor = useRef<number | null>(null)
  const modeSeconds = preferences[timer.mode] * 60

  // A duration edited in settings applies to the current pause point.
  useEffect(() => {
    if (timer.running) return
    if (timer.totalSec === timer.remainingSec && timer.totalSec !== modeSeconds) {
      update({ ...timer, totalSec: modeSeconds, remainingSec: modeSeconds })
    }
  }, [modeSeconds, timer, update])

  useEffect(() => {
    if (!timer.running) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [timer.running, timer.endsAt])

  const remaining =
    timer.running && timer.endsAt ? Math.max(0, (timer.endsAt - now) / 1000) : timer.remainingSec

  const advance = useCallback(
    (record: boolean) => {
      const wasFocus = timer.mode === 'focus'
      const counted = wasFocus ? timer.cycleFocusCount + 1 : timer.cycleFocusCount
      const nextMode: Mode = wasFocus
        ? counted >= preferences.longBreakEvery
          ? 'long'
          : 'short'
        : 'focus'
      const nextCycle = wasFocus
        ? nextMode === 'long'
          ? 0
          : counted
        : timer.mode === 'long'
          ? 0
          : timer.cycleFocusCount
      const nextSeconds = preferences[nextMode] * 60
      const autoStart = wasFocus ? preferences.autoStartBreaks : preferences.autoStartFocus
      const finishedAt = Date.now()

      if (record) {
        onFocusComplete(timer.totalSec, timer.startedAt ?? finishedAt, finishedAt)
      }

      update({
        mode: nextMode,
        running: autoStart,
        endsAt: autoStart ? finishedAt + nextSeconds * 1000 : null,
        remainingSec: nextSeconds,
        totalSec: nextSeconds,
        startedAt: autoStart ? finishedAt : null,
        cycleFocusCount: nextCycle,
      })

      onFinish({
        mode: timer.mode,
        nextMode,
        nextSeconds,
        seconds: timer.totalSec,
        autoStarted: autoStart,
      })
    },
    [onChime, onFinish, onFocusComplete, preferences, timer, update],
  )

  useEffect(() => {
    if (!timer.running || !timer.endsAt) return
    if (now < timer.endsAt) return
    if (firedFor.current === timer.endsAt) return
    firedFor.current = timer.endsAt
    onChime()
    advance(timer.mode === 'focus')
  }, [now, timer, advance, onChime])

  const start = useCallback(() => {
    if (timer.running) return
    const seconds = timer.remainingSec > 0.5 ? timer.remainingSec : timer.totalSec
    const startedAt = timer.startedAt ?? Date.now()
    update({
      ...timer,
      running: true,
      startedAt,
      endsAt: Date.now() + seconds * 1000,
      remainingSec: seconds,
    })
  }, [timer, update])

  const pause = useCallback(() => {
    if (!timer.running || !timer.endsAt) return
    update({
      ...timer,
      running: false,
      endsAt: null,
      remainingSec: Math.max(0, (timer.endsAt - Date.now()) / 1000),
    })
  }, [timer, update])

  const reset = useCallback(() => {
    const elapsedNow =
      timer.running && timer.endsAt
        ? Math.max(0, timer.totalSec - Math.max(0, (timer.endsAt - Date.now()) / 1000))
        : Math.max(0, timer.totalSec - timer.remainingSec)

    if (timer.mode === 'focus' && elapsedNow >= 60) {
      onFocusComplete(Math.round(elapsedNow), timer.startedAt ?? Date.now(), Date.now())
    }

    const seconds = preferences[timer.mode] * 60
    update({
      mode: timer.mode,
      running: false,
      endsAt: null,
      remainingSec: seconds,
      totalSec: seconds,
      startedAt: null,
      cycleFocusCount: timer.cycleFocusCount,
    })
  }, [onFocusComplete, preferences, timer, update])

  const skip = useCallback(() => {
    advance(false)
  }, [advance])

  const selectMode = useCallback(
    (mode: Mode) => {
      const seconds = preferences[mode] * 60
      update({
        ...timer,
        mode,
        running: false,
        endsAt: null,
        remainingSec: seconds,
        totalSec: seconds,
        startedAt: null,
      })
    },
    [preferences, timer, update],
  )

  const progress = timer.totalSec > 0 ? Math.min(1, Math.max(0, (timer.totalSec - remaining) / timer.totalSec)) : 0

  return {
    mode: timer.mode,
    running: timer.running,
    remaining,
    totalSec: timer.totalSec,
    cycleFocusCount: timer.cycleFocusCount,
    progress,
    start,
    pause,
    reset,
    skip,
    selectMode,
  }
}
