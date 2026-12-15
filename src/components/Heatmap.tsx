import { useMemo, useState } from 'react'
import { buildHeatmap, heatLevel, totalsByDay } from '../lib/stats'
import { formatDayLong, formatDuration, formatMonth } from '../lib/time'
import type { FocusSession } from '../lib/types'

const WEEKS = 26
const LEVELS = [0, 1, 2, 3, 4] as const

interface Tooltip {
  text: string
  x: number
  y: number
}

export function Heatmap({ sessions, today }: { sessions: FocusSession[]; today: string }) {
  const grid = useMemo(() => buildHeatmap(WEEKS, today), [today])
  const totals = useMemo(() => totalsByDay(sessions), [sessions])
  const [tip, setTip] = useState<Tooltip | null>(null)

  const showTip = (element: HTMLElement, text: string) => {
    const rect = element.getBoundingClientRect()
    setTip({ text, x: rect.left + rect.width / 2, y: rect.top - 8 })
  }

  return (
    <div className="heatmap-block">
      <div className="heatmap-head">
        <h3 className="section-title">Focus heatmap</h3>
        <span className="heatmap-note">Last {WEEKS} weeks</span>
      </div>

      <div className="heatmap">
        <div className="heatmap-months" aria-hidden="true">
          {grid.map((week, index) => {
            const label = formatMonth(week[0].key)
            const previous = index > 0 ? formatMonth(grid[index - 1][0].key) : ''
            return (
              <span key={week[0].key} className="heatmap-month">
                {label !== previous ? label : ''}
              </span>
            )
          })}
        </div>

        <div className="heatmap-body">
          <div className="heatmap-days" aria-hidden="true">
            {['Mon', '', 'Wed', '', 'Fri', '', 'Sun'].map((label, index) => (
              <span key={index}>{label}</span>
            ))}
          </div>

          <div className="heatmap-grid">
            {grid.map((week) => (
              <div className="heatmap-week" key={week[0].key}>
                {week.map((cell) => {
                  const total = totals[cell.key]
                  const seconds = total?.seconds ?? 0
                  const count = total?.sessions ?? 0
                  const level = heatLevel(seconds)
                  const text =
                    seconds > 0
                      ? `${formatDayLong(cell.key)} · ${formatDuration(seconds)} · ${count} ${count === 1 ? 'session' : 'sessions'}`
                      : `${formatDayLong(cell.key)} · no focus yet`
                  return (
                    <button
                      key={cell.key}
                      type="button"
                      className={`heat-cell${cell.today ? ' is-today' : ''}`}
                      data-level={level}
                      disabled={cell.future}
                      aria-label={text}
                      onMouseEnter={(event) => showTip(event.currentTarget, text)}
                      onMouseLeave={() => setTip(null)}
                      onFocus={(event) => showTip(event.currentTarget, text)}
                      onBlur={() => setTip(null)}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="heatmap-legend">
          <span>Less</span>
          {LEVELS.map((level) => (
            <span key={level} className="heat-swatch" data-level={level} aria-hidden="true" />
          ))}
          <span>More</span>
        </div>
      </div>

      {tip && (
        <div className="heat-tip" style={{ left: tip.x, top: tip.y }} role="status">
          {tip.text}
        </div>
      )}
    </div>
  )
}
