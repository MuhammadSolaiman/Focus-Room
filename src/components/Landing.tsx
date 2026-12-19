import { useEffect } from 'react'
import { THEMES, themeById } from '../lib/themes'
import type { ThemeId } from '../lib/types'
import {
  ChartIcon,
  CheckIcon,
  ClockIcon,
  FlameIcon,
  MarkIcon,
  NoiseIcon,
  RainIcon,
  TaskIcon,
} from './Icons'
import { ProgressRing } from './ProgressRing'
import { Scene } from './Scene'
import { SeasonSwitcher } from './SeasonSwitcher'

interface LandingProps {
  theme: ThemeId
  animated: boolean
  onTheme: (theme: ThemeId) => void
  onEnter: () => void
  onEnterRoom: (theme: ThemeId) => void
}

const FEATURES = [
  {
    Icon: ClockIcon,
    title: 'A Pomodoro that fits you',
    copy: 'Set focus and break lengths, choose how often a long rest comes, and let the next block start on its own if you like.',
  },
  {
    Icon: MarkIcon,
    title: 'Five seasons, one calm',
    copy: 'Spring, summer, monsoon, autumn or winter. Each season has its own light, colour and slow-moving air.',
  },
  {
    Icon: NoiseIcon,
    title: 'Sound you can shape',
    copy: 'Layer rain, stream, forest, fire, café, waves, a warm pad and brown noise. Each sound has its own character, and every one is bundled with the app.',
  },
  {
    Icon: TaskIcon,
    title: 'One clear task list',
    copy: 'Plan the day, attach a task to the timer, and watch its session dots fill as you work through the block.',
  },
  {
    Icon: ChartIcon,
    title: 'A record of the work',
    copy: 'Every finished block is saved with its time, task and room. Filter the last 7 or 30 days, or read the 16-week heatmap.',
  },
  {
    Icon: CheckIcon,
    title: 'Private by design',
    copy: 'No account, no server, no tracking. Your sessions stay in this browser, and you can export a backup at any time.',
  },
]

const STEPS = [
  {
    number: '01',
    title: 'Name one task',
    copy: 'Write the thing that matters most today. A small task is easier to start than a big plan.',
  },
  {
    number: '02',
    title: 'Set the room',
    copy: 'Pick a room and layer the sounds you like. Focus Room remembers both for the next visit.',
  },
  {
    number: '03',
    title: 'Work, then rest',
    copy: 'Focus for 25 minutes. When the chime rings, stand up and step away. Repeat, and the heatmap fills itself.',
  },
]

const FAQ = [
  {
    question: 'Is Focus Room really free?',
    answer:
      'Yes. There is no account, no trial and no paid plan. The timer, sounds, tasks, history and heatmap are all included.',
  },
  {
    question: 'Where is my data stored?',
    answer:
      'In this browser, on this device, using local storage. No data is sent to a server. Use the export button in settings to keep a backup.',
  },
  {
    question: 'Can I change the timer lengths?',
    answer:
      'Yes. Open settings and set focus from 5 to 90 minutes, short breaks from 1 to 30, long breaks from 5 to 60, and a long break every 2 to 8 sessions.',
  },
  {
    question: 'Why do I hear nothing at first?',
    answer:
      'Browsers block audio until you click. Turn the sound switch on, or press a sound name, and the mix starts. Your volume settings are saved.',
  },
  {
    question: 'Does it work on my phone?',
    answer:
      'Yes. The room fits a phone screen, with tasks, sound and stats in a bottom bar. It also works offline after the first load.',
  },
]

export function Landing({ theme, animated, onTheme, onEnter, onEnterRoom }: LandingProps) {
  const room = themeById(theme)
  const activeRoom = THEMES.find((item) => item.id === theme) ?? THEMES[0]

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  return (
    <div className="landing" data-theme={theme}>
      <div className="landing-bg" aria-hidden="true">
        <Scene theme={theme} animated={animated} />
      </div>

      <div className="landing-content">
        <header className="landing-nav">
          <div className="landing-nav-inner">
            <a className="brand" href="#top" aria-label="Focus Room home">
              <span className="brand-mark" aria-hidden="true">
                <MarkIcon className="h-[26px] w-[26px]" />
              </span>
              <span className="min-w-0">
                <span className="brand-name">Focus Room</span>
                <span className="brand-room">
                  <span className="brand-dot" aria-hidden="true" />
                  A quiet place to work
                </span>
              </span>
            </a>

            <nav className="landing-links" aria-label="Page sections">
              <a href="#features">Features</a>
              <a href="#seasons">Seasons</a>
              <a href="#how-it-works">How it works</a>
              <a href="#questions">Questions</a>
            </nav>

            <div className="landing-nav-actions">
              <SeasonSwitcher theme={theme} onChange={onTheme} />
              <span className="header-rule" aria-hidden="true" />
              <button type="button" className="btn-primary landing-nav-cta" onClick={onEnter}>
                Enter the room
              </button>
            </div>
          </div>
        </header>

        <main id="top">
          <section className="landing-hero">
            <div>
              <p className="hero-eyebrow">
                <span className="brand-dot" aria-hidden="true" />
                A focus room for every season
              </p>
              <h1 className="hero-title">
                Make space for the work that <em>matters</em>.
              </h1>
              <p className="hero-copy">
                Focus Room is a Pomodoro timer with five seasons, live ambient sound, a daily task
                list and a map of every focused minute. It is quiet, private and ready when you
                are.
              </p>
              <div className="hero-actions">
                <button type="button" className="btn-primary" onClick={onEnter}>
                  Enter Focus Room
                </button>
                <a className="btn-ghost" href="#features">
                  See what is inside
                </a>
              </div>
              <p className="hero-meta">
                <span>Free</span>
                <span className="dot" aria-hidden="true" />
                <span>No account</span>
                <span className="dot" aria-hidden="true" />
                <span>Works offline</span>
                <span className="dot" aria-hidden="true" />
                <span>Saved on this device</span>
              </p>
            </div>

            <div className="mock-room" aria-label="Preview of a focus session">
              <div className="mock-head">
                <span className="eyebrow">
                  {activeRoom.season} · {activeRoom.room}
                </span>
                <span className="mock-live">
                  <span aria-hidden="true" />
                  In the room
                </span>
              </div>

              <ProgressRing progress={0.31} running={false}>
                <p className="ring-task">
                  <span className="ring-task-dot" aria-hidden="true" />
                  <span className="truncate">Drafting the report</span>
                </p>
                <p className="mock-time">17:12</p>
                <p className="ring-status">Focus · 2 of 4</p>
                <div className="ring-dots" aria-hidden="true">
                  <span className="ring-dot is-done" />
                  <span className="ring-dot is-done" />
                  <span className="ring-dot is-current" />
                  <span className="ring-dot" />
                </div>
              </ProgressRing>

              <div className="mock-sounds" aria-hidden="true">
                <div className="mock-sound">
                  <RainIcon className="h-4 w-4" />
                  <span>Rain</span>
                  <span className="mock-bar">
                    <i style={{ width: '62%' }} />
                  </span>
                </div>
                <div className="mock-sound">
                  <FlameIcon className="h-4 w-4" />
                  <span>Fire</span>
                  <span className="mock-bar">
                    <i style={{ width: '28%' }} />
                  </span>
                </div>
                <div className="mock-sound">
                  <NoiseIcon className="h-4 w-4" />
                  <span>Brown noise</span>
                  <span className="mock-bar">
                    <i style={{ width: '16%' }} />
                  </span>
                </div>
              </div>

              <p className="mock-note">A preview of one session. Nothing is running.</p>
            </div>
          </section>

          <section className="landing-strip" aria-label="At a glance">
            <div>
              <strong>25</strong>
              <span>minutes of focus</span>
            </div>
            <div>
              <strong>5</strong>
              <span>seasons to work in</span>
            </div>
            <div>
              <strong>8</strong>
              <span>layers of sound</span>
            </div>
            <div>
              <strong>0</strong>
              <span>accounts needed</span>
            </div>
          </section>

          <section className="landing-section" id="features">
            <p className="eyebrow">Inside the room</p>
            <h2 className="section-heading">Everything a good work session needs.</h2>
            <p className="section-lede">
              No dashboards to set up, no habits to build first. Open the room, choose a task, and
              start the clock.
            </p>
            <div className="feature-grid">
              {FEATURES.map(({ Icon, title, copy }) => (
                <article className="feature-card" key={title}>
                  <span className="feature-icon" aria-hidden="true">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <h3 className="feature-title">{title}</h3>
                  <p className="feature-copy">{copy}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="landing-section" id="seasons">
            <p className="eyebrow">Five seasons</p>
            <h2 className="section-heading">Pick the season you work best in.</h2>
            <p className="section-lede">
              Each season changes the colours, the background motion and the mood of the timer. Your
              choice is saved for next time.
            </p>
            <div className="room-grid">
              {THEMES.map((item) => (
                <article
                  className={`room-card${item.id === theme ? ' is-active' : ''}`}
                  key={item.id}
                >
                  <div
                    className="room-preview"
                    style={{
                      background: `linear-gradient(180deg, rgba(10, 8, 6, 0.05), rgba(10, 8, 6, 0.55)), ${item.swatch}`,
                    }}
                  >
                    <span>{item.room}</span>
                  </div>
                  <div className="room-card-body">
                    <h3 className="room-card-title">{item.name}</h3>
                    <p className="room-card-copy">{item.description}</p>
                    <button
                      type="button"
                      className="room-card-cta"
                      onClick={() => onEnterRoom(item.id)}
                    >
                      {item.id === theme ? 'Open this season' : 'Enter this season'}
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="landing-section" id="how-it-works">
            <p className="eyebrow">How it works</p>
            <h2 className="section-heading">Three steps, then silence.</h2>
            <div className="steps">
              {STEPS.map((step) => (
                <article className="step" key={step.number}>
                  <p className="step-num">{step.number}</p>
                  <h3 className="step-title">{step.title}</h3>
                  <p className="step-copy">{step.copy}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="landing-section" aria-label="Privacy">
            <div className="landing-privacy">
              <div>
                <p className="eyebrow">Private by default</p>
                <h2 className="privacy-title">Your focus stays yours.</h2>
                <p className="privacy-copy">
                  Focus Room runs in your browser. It does not ask for an email, it does not call a
                  server, and it does not track what you do. Move to another device when you choose,
                  with a backup file you control.
                </p>
              </div>
              <ul className="privacy-list">
                <li>
                  <CheckIcon className="h-4 w-4" />
                  Timers, tasks and history saved on this device
                </li>
                <li>
                  <CheckIcon className="h-4 w-4" />
                  One-click JSON export and import
                </li>
                <li>
                  <CheckIcon className="h-4 w-4" />
                  No sign-up, no ads, no third-party scripts
                </li>
              </ul>
            </div>
          </section>

          <section className="landing-section" id="questions">
            <p className="eyebrow">Questions</p>
            <h2 className="section-heading">A few things to know.</h2>
            <div className="faq-list">
              {FAQ.map((item) => (
                <details key={item.question}>
                  <summary>{item.question}</summary>
                  <p className="faq-answer">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="landing-cta">
            <p className="eyebrow">Ready when you are</p>
            <h2>One click. Twenty-five quiet minutes.</h2>
            <p>
              The room is open. Choose a task, set the light and sound, and start the first block of
              the day.
            </p>
            <div className="hero-actions is-centered">
              <button type="button" className="btn-primary" onClick={onEnter}>
                Enter Focus Room
              </button>
              <button type="button" className="btn-ghost" onClick={() => onEnterRoom(theme)}>
                Start in {room.season}
              </button>
            </div>
          </section>
        </main>

        <footer className="landing-footer">
          <p>Focus Room — a quiet place for deep work.</p>
          <nav aria-label="Footer">
            <a href="#features">Features</a>
                            <a href="#seasons">Seasons</a>
            <a href="#how-it-works">How it works</a>
            <a href="#questions">Questions</a>
          </nav>
          <p>No accounts, no cloud, no noise.</p>
        </footer>
      </div>
    </div>
  )
}
