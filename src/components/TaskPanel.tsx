import { useState, type FormEvent } from 'react'
import { formatDayLong } from '../lib/time'
import type { Task } from '../lib/types'
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon, TrashIcon } from './Icons'

interface TaskPanelProps {
  day: string
  tasks: Task[]
  activeId: string | null
  canCarry: boolean
  onAdd: (title: string, estimate: number) => void
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onSetActive: (id: string) => void
  onCarry: () => void
  className?: string
  showHead?: boolean
  onMinimize?: () => void
  minimizeSide?: 'left' | 'right'
}

export function TaskPanel({
  day,
  tasks,
  activeId,
  canCarry,
  onAdd,
  onToggle,
  onDelete,
  onSetActive,
  onCarry,
  className,
  showHead = true,
  onMinimize,
  minimizeSide = 'left',
}: TaskPanelProps) {
  const [draft, setDraft] = useState('')
  const [estimate, setEstimate] = useState(1)

  const done = tasks.filter((task) => task.done).length
  const percent = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const title = draft.trim()
    if (!title) return
    onAdd(title, estimate)
    setDraft('')
    setEstimate(1)
  }

  return (
    <section className={`panel task-panel${className ? ` ${className}` : ''}`} aria-label="Today's tasks">
      {showHead && (
        <header className="panel-head">
          <div>
            <p className="eyebrow">Today</p>
            <h2 className="panel-title">{formatDayLong(day)}</h2>
          </div>
          <div className="panel-head-actions">
            <span className="panel-count">
              {tasks.length === 0 ? 'Empty' : `${done}/${tasks.length}`}
            </span>
            {onMinimize && (
              <button
                type="button"
                className="panel-min-btn"
                onClick={onMinimize}
                aria-label="Minimise the tasks panel"
                title="Minimise"
              >
                {minimizeSide === 'left' ? (
                  <ChevronLeftIcon className="h-[15px] w-[15px]" />
                ) : (
                  <ChevronRightIcon className="h-[15px] w-[15px]" />
                )}
              </button>
            )}
          </div>
        </header>
      )}

      <div className="panel-progress" aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </div>

      <form className="task-form" onSubmit={submit}>
        <input
          className="field"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add a task for today"
          maxLength={160}
          aria-label="New task"
        />
        <button
          type="button"
          className="task-estimate"
          onClick={() => setEstimate((value) => (value >= 4 ? 1 : value + 1))}
          title={`${estimate} session${estimate === 1 ? '' : 's'}. Click to change the estimate.`}
          aria-label={`Estimate ${estimate} sessions. Change estimate.`}
        >
          {Array.from({ length: estimate }, (_, index) => (
            <span key={index} className="task-estimate-dot" />
          ))}
        </button>
        <button type="submit" className="icon-btn task-add" disabled={!draft.trim()} aria-label="Add task">
          <PlusIcon className="h-[17px] w-[17px]" />
        </button>
      </form>

      <div className="task-list scroll-area">
        {tasks.length === 0 && (
          <div className="task-empty">
            <span className="task-empty-mark" aria-hidden="true" />
            <p className="task-empty-title">A clear page.</p>
            <p className="task-empty-copy">Add the one thing that matters most today.</p>
          </div>
        )}

        {tasks.map((task) => {
          const isActive = task.id === activeId && !task.done
          return (
            <div key={task.id} className={`task${isActive ? ' is-active' : ''}${task.done ? ' is-done' : ''}`}>
              <button
                type="button"
                className="task-check"
                onClick={() => onToggle(task.id)}
                aria-label={task.done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
                aria-pressed={task.done}
              >
                {task.done && <CheckIcon className="h-[12px] w-[12px]" />}
              </button>

              <button
                type="button"
                className="task-main"
                onClick={() => onSetActive(task.id)}
                aria-current={isActive ? 'true' : undefined}
                title={isActive ? 'This is your active task' : 'Make this the active task'}
              >
                <span className="task-title">{task.title}</span>
                <span className="task-meta">
                  <span className="task-dots" aria-hidden="true">
                    {Array.from({ length: task.estimate }, (_, index) => (
                      <span
                        key={index}
                        className={`task-dot${index < task.completedSessions ? ' is-full' : ''}`}
                      />
                    ))}
                  </span>
                  <span className="task-sessions">
                    {Math.min(task.completedSessions, task.estimate)}/{task.estimate} sessions
                  </span>
                </span>
              </button>

              <button
                type="button"
                className="task-delete"
                onClick={() => onDelete(task.id)}
                aria-label={`Delete ${task.title}`}
              >
                <TrashIcon className="h-[15px] w-[15px]" />
              </button>
            </div>
          )
        })}
      </div>

      <footer className="panel-foot">
        <p>{tasks.length === 0 ? 'Nothing planned yet.' : `${tasks.length - done} left`}</p>
        {canCarry && (
          <button type="button" className="link-btn" onClick={onCarry}>
            Carry from yesterday
          </button>
        )}
      </footer>
    </section>
  )
}
