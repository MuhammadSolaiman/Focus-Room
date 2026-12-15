import { useEffect, useState } from 'react'
import { dayKey } from '../lib/time'

/** Keeps the current day fresh across midnight and tab wake-ups. */
export function useToday(): string {
  const [today, setToday] = useState(() => dayKey())

  useEffect(() => {
    const refresh = () => setToday(dayKey())
    const id = window.setInterval(refresh, 30_000)
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return today
}
