import { useEffect, useRef } from 'react'
import { THEMES } from '../lib/themes'
import type { ThemeId } from '../lib/types'

type ParticleKind = 'dust' | 'rain' | 'firefly' | 'petal' | 'still'

const KIND: Record<ThemeId, ParticleKind> = {
  cozy: 'dust',
  rainy: 'rain',
  forest: 'firefly',
  minimal: 'still',
  sky: 'petal',
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  phase: number
  length: number
}

const BOKEH = [
  { left: 12, top: 68, size: 90, opacity: 0.16 },
  { left: 21, top: 78, size: 42, opacity: 0.24 },
  { left: 33, top: 63, size: 130, opacity: 0.12 },
  { left: 46, top: 82, size: 56, opacity: 0.2 },
  { left: 58, top: 70, size: 96, opacity: 0.14 },
  { left: 69, top: 84, size: 36, opacity: 0.26 },
  { left: 77, top: 66, size: 118, opacity: 0.12 },
  { left: 88, top: 78, size: 64, opacity: 0.18 },
  { left: 7, top: 88, size: 48, opacity: 0.2 },
  { left: 94, top: 92, size: 84, opacity: 0.12 },
]

function seed(kind: ParticleKind, width: number, height: number): Particle[] {
  const count =
    kind === 'rain' ? 150 : kind === 'firefly' ? 26 : kind === 'dust' ? 46 : kind === 'petal' ? 28 : 0
  return Array.from({ length: count }, () => {
    if (kind === 'rain') {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: -0.6 - Math.random() * 0.7,
        vy: 6 + Math.random() * 11,
        size: 0.6 + Math.random() * 0.7,
        alpha: 0.06 + Math.random() * 0.16,
        phase: Math.random() * Math.PI * 2,
        length: 7 + Math.random() * 15,
      }
    }
    if (kind === 'firefly') {
      return {
        x: Math.random() * width,
        y: height * (0.35 + Math.random() * 0.6),
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.12,
        size: 0.9 + Math.random() * 1.7,
        alpha: 0.35 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        length: 0,
      }
    }
    if (kind === 'petal') {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0.12 + Math.random() * 0.22,
        vy: 0.22 + Math.random() * 0.34,
        size: 2 + Math.random() * 2.6,
        alpha: 0.18 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        length: 0.5 + Math.random() * 0.35,
      }
    }
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -0.05 - Math.random() * 0.13,
      size: 0.5 + Math.random() * 1.2,
      alpha: 0.08 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
      length: 0,
    }
  })
}

export function Scene({ theme, animated }: { theme: ThemeId; animated: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !animated) return
    const context = canvas.getContext('2d')
    if (!context) return

    const kind = KIND[theme]
    if (kind === 'still') return

    let width = window.innerWidth
    let height = window.innerHeight
    let particles: Particle[] = []
    let frame = 0
    let paused = document.visibilityState === 'hidden'

    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * ratio)
      canvas.height = Math.floor(height * ratio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (particles.length === 0) particles = seed(kind, width, height)
    }

    const draw = (time: number) => {
      frame = window.requestAnimationFrame(draw)
      if (paused) return
      context.clearRect(0, 0, width, height)

      if (kind === 'rain') {
        context.lineCap = 'round'
        for (const p of particles) {
          context.strokeStyle = `rgba(200, 226, 244, ${p.alpha})`
          context.lineWidth = p.size
          context.beginPath()
          context.moveTo(p.x, p.y)
          context.lineTo(p.x + p.vx * 4, p.y + p.length)
          context.stroke()
          p.x += p.vx
          p.y += p.vy
          if (p.y > height + 20) {
            p.y = -20
            p.x = Math.random() * width
          }
          if (p.x < -20) p.x = width + 10
        }
        return
      }

      if (kind === 'petal') {
        for (const p of particles) {
          p.x += p.vx + Math.sin(time * 0.0005 + p.phase) * 0.22
          p.y += p.vy
          if (p.y > height + 14) {
            p.y = -14
            p.x = Math.random() * width
          }
          if (p.x > width + 14) p.x = -14
          context.save()
          context.translate(p.x, p.y)
          context.rotate(Math.sin(time * 0.0006 + p.phase) * 0.9 + p.phase)
          context.fillStyle = `rgba(84, 132, 232, ${p.alpha})`
          context.beginPath()
          context.ellipse(0, 0, p.size, p.size * p.length, 0, 0, Math.PI * 2)
          context.fill()
          context.restore()
        }
        return
      }

      if (kind === 'firefly') {
        for (const p of particles) {
          p.x += p.vx + Math.sin(time * 0.0003 + p.phase) * 0.12
          p.y += p.vy + Math.cos(time * 0.00023 + p.phase) * 0.09
          if (p.x < 0) p.x = width
          if (p.x > width) p.x = 0
          if (p.y < height * 0.2) p.y = height * 0.2
          if (p.y > height) p.y = height
          const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 0.0011 + p.phase))
          const glow = context.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 7)
          glow.addColorStop(0, `rgba(226, 242, 188, ${p.alpha * pulse})`)
          glow.addColorStop(0.35, `rgba(196, 226, 160, ${p.alpha * pulse * 0.35})`)
          glow.addColorStop(1, 'rgba(170, 210, 140, 0)')
          context.fillStyle = glow
          context.beginPath()
          context.arc(p.x, p.y, p.size * 7, 0, Math.PI * 2)
          context.fill()
        }
        return
      }

      for (const p of particles) {
        p.x += p.vx + Math.sin(time * 0.0004 + p.phase) * 0.08
        p.y += p.vy
        if (p.y < -10) {
          p.y = height + 10
          p.x = Math.random() * width
        }
        if (p.x < -10) p.x = width + 10
        if (p.x > width + 10) p.x = -10
        context.fillStyle = `rgba(248, 224, 190, ${p.alpha})`
        context.beginPath()
        context.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        context.fill()
      }
    }

    const onVisibility = () => {
      paused = document.visibilityState === 'hidden'
    }

    resize()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    frame = window.requestAnimationFrame(draw)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [theme, animated])

  return (
    <div className={`scene scene-${theme}`} aria-hidden="true">
      {THEMES.map((item) => (
        <div
          key={item.id}
          className={`scene-bg scene-bg-${item.id}${item.id === theme ? ' is-active' : ''}`}
        />
      ))}

      <div className="scene-art" key={theme}>
        {theme === 'forest' && (
          <svg className="scene-pines" viewBox="0 0 1440 420" preserveAspectRatio="none">
            <path
              d="M0 420V300l38-70 38 70v-40l44-84 44 84v46l50-96 54 96v20l42-74 44 74v34l58-104 58 104v28l48-82 48 82v38l52-92 54 92v22l46-78 46 78v40l50-88 50 88v-52l42-70 42 70v-60l38 60v-40l36 52v98z"
              fill="rgba(6, 18, 12, 0.55)"
            />
            <path
              d="M0 420v-46l52-92 52 92v-24l60-104 60 104v18l48-84 48 84v30l56-98 56 98v24l50-88 50 88v36l54-92 54 92v22l48-84 48 84v20l54-96 54 96v46z"
              fill="rgba(4, 14, 10, 0.7)"
            />
          </svg>
        )}

        {theme === 'rainy' && (
          <>
            <div className="scene-window">
              <span className="scene-muntin scene-muntin-v" />
              <span className="scene-muntin scene-muntin-h" />
            </div>
            <div className="scene-bokeh">
              {BOKEH.map((dot, index) => (
                <span
                  key={index}
                  style={{
                    left: `${dot.left}%`,
                    top: `${dot.top}%`,
                    width: dot.size,
                    height: dot.size,
                    opacity: dot.opacity,
                  }}
                />
              ))}
            </div>
          </>
        )}

        {theme === 'cozy' && (
          <div className="scene-cozy">
            <svg className="scene-arch" viewBox="0 0 900 900">
              <path
                d="M120 900V430a330 330 0 0 1 660 0v470"
                fill="none"
                stroke="rgba(240, 200, 150, 0.1)"
                strokeWidth="1.2"
              />
              <path
                d="M190 900V440a260 260 0 0 1 520 0v460"
                fill="none"
                stroke="rgba(240, 200, 150, 0.06)"
                strokeWidth="1"
              />
            </svg>
            <div className="scene-lamp" />
          </div>
        )}

        {theme === 'sky' && (
          <div className="scene-sky">
            <span className="scene-sun" />
            <span className="scene-cloud scene-cloud-a" />
            <span className="scene-cloud scene-cloud-b" />
          </div>
        )}

        {theme === 'minimal' && (
          <div className="scene-paper">
            <span className="scene-horizon" />
            <svg className="scene-arc" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax meet">
              <circle cx="600" cy="560" r="330" fill="none" stroke="rgba(70, 58, 44, 0.13)" />
              <circle cx="600" cy="560" r="238" fill="none" stroke="rgba(70, 58, 44, 0.09)" />
            </svg>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="scene-canvas" />
      <div className="scene-grain" />
      <div className="scene-vignette" />
    </div>
  )
}
