import { useId, type ReactNode } from 'react'

interface ProgressRingProps {
  progress: number
  children: ReactNode
  running: boolean
}

const RADIUS = 88
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function ProgressRing({ progress, children, running }: ProgressRingProps) {
  const gradientId = useId().replace(/:/g, '')
  const clamped = Math.min(1, Math.max(0, progress))

  return (
    <div className={`ring-wrap${running ? ' is-running' : ''}`}>
      <div className="ring-halo" aria-hidden="true" />
      <svg className="ring-svg" viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent-bright)" />
            <stop offset="60%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent-deep)" />
          </linearGradient>
        </defs>
        <circle className="ring-track" cx="100" cy="100" r={RADIUS} />
        <circle
          className="ring-progress"
          cx="100"
          cy="100"
          r={RADIUS}
          stroke={`url(#${gradientId})`}
          style={{
            strokeDasharray: CIRCUMFERENCE,
            strokeDashoffset: CIRCUMFERENCE * (1 - clamped),
          }}
        />
        <g transform={`rotate(${clamped * 360} 100 100)`}>
          <circle className="ring-head-glow" cx={100 + RADIUS} cy="100" r="5" />
          <circle className="ring-head" cx={100 + RADIUS} cy="100" r="2.3" />
        </g>
      </svg>
      <div className="ring-content">{children}</div>
    </div>
  )
}
