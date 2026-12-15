import { useEffect, useRef, type ReactNode } from 'react'
import { CloseIcon } from './Icons'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  eyebrow?: string
  side?: 'center' | 'right' | 'bottom'
  actions?: ReactNode
  children: ReactNode
  className?: string
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function Sheet({
  open,
  onClose,
  title,
  eyebrow,
  side = 'center',
  actions,
  children,
  className,
}: SheetProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    previousFocus.current = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    panel?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panel) return
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null,
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      previousFocus.current?.focus?.()
    }
  }, [open, onClose])

  return (
    <div className={`sheet-wrap${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <button type="button" className="sheet-backdrop" tabIndex={-1} aria-label={`Close ${title}`} onClick={onClose} />
      <div
        ref={panelRef}
        className={`sheet-panel sheet-${side}${className ? ` ${className}` : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <header className="sheet-head">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 className="sheet-title">{title}</h2>
          </div>
          <div className="sheet-actions">
            {actions}
            <button type="button" className="icon-btn" onClick={onClose} aria-label={`Close ${title}`}>
              <CloseIcon className="h-[18px] w-[18px]" />
            </button>
          </div>
        </header>
        <div className="sheet-body scroll-area">{children}</div>
      </div>
    </div>
  )
}
