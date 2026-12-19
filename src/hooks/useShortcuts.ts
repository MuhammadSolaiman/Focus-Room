import { useEffect, useRef } from 'react'
import type { ThemeId } from '../lib/types'

interface ShortcutHandlers {
  onToggle: () => void
  onReset: () => void
  onSkip: () => void
  onTheme: (theme: ThemeId) => void
  enabled?: boolean
}

const THEME_KEYS: Record<string, ThemeId> = {
  '1': 'cozy',
  '2': 'rainy',
  '3': 'forest',
  '4': 'minimal',
  '5': 'sky',
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

export function useShortcuts(handlers: ShortcutHandlers): void {
  const ref = useRef(handlers)
  ref.current = handlers

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      if (ref.current.enabled === false) return
      if (isTypingTarget(event.target)) return

      if (event.key === ' ') {
        // A focused button already receives the space key as a click.
        if (event.target instanceof HTMLElement && event.target.closest('button')) return
        event.preventDefault()
        ref.current.onToggle()
        return
      }
      if (event.key === 'r' || event.key === 'R') {
        ref.current.onReset()
        return
      }
      if (event.key === 's' || event.key === 'S') {
        ref.current.onSkip()
        return
      }
      const theme = THEME_KEYS[event.key]
      if (theme) ref.current.onTheme(theme)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
