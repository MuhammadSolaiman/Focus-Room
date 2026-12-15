const pad = (value: number): string => String(value).padStart(2, '0')

/** Seconds as mm:ss, rounded up so a fresh 25 minute timer reads 25:00. */
export function formatClock(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds))
  return `${pad(Math.floor(whole / 60))}:${pad(whole % 60)}`
}

export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60)
  if (minutes <= 0 && seconds > 0) return '<1m'
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`
}

export function formatHours(seconds: number): string {
  const hours = seconds / 3600
  if (hours === 0) return '0h'
  if (hours < 10) return `${hours.toFixed(1)}h`
  return `${Math.round(hours)}h`
}

export function dayKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseDayKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

export function shiftDay(key: string, amount: number): string {
  const date = parseDayKey(key)
  date.setDate(date.getDate() + amount)
  return dayKey(date)
}

export function weekdayIndexMonday(key: string): number {
  return (parseDayKey(key).getDay() + 6) % 7
}

export function startOfWeek(key: string): string {
  return shiftDay(key, -weekdayIndexMonday(key))
}

export function formatDayLong(key: string): string {
  return parseDayKey(key).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function formatDayHeading(key: string, today: string): string {
  if (key === today) return 'Today'
  if (key === shiftDay(today, -1)) return 'Yesterday'
  return formatDayLong(key)
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatMonth(key: string): string {
  return parseDayKey(key).toLocaleDateString(undefined, { month: 'short' })
}

export function minutesLabel(minutes: number): string {
  return minutes === 1 ? '1 minute' : `${minutes} minutes`
}
