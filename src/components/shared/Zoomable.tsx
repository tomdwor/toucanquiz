import { useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ZoomContext } from '../../context/ZoomContext'

interface ZoomableProps {
  /** Accessible name of the content, e.g. "Diagram" */
  label: string
  /** Classes for the inline wrapper */
  className?: string
  /** Inline content; must be phrasing content, as images are rendered inside <p> */
  children: ReactNode
  /** Content of the full-screen viewer: fitted to the screen, or enlarged and scrollable */
  renderFull: (actualSize: boolean) => ReactNode
}

export function Zoomable({ label, className = '', children, renderFull }: ZoomableProps) {
  const enabled = useContext(ZoomContext)
  const [open, setOpen] = useState(false)

  if (!enabled) return <span className={className}>{children}</span>

  return (
    <>
      <span
        role="button"
        tabIndex={0}
        aria-label={`${label} (open full size)`}
        title="Open full size"
        className={`cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${className}`}
        // Stop propagation so that zooming never selects a choice or advances the quiz
        onClick={(e) => {
          e.stopPropagation()
          setOpen(true)
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return
          e.preventDefault()
          e.stopPropagation()
          setOpen(true)
        }}
      >
        {children}
      </span>
      {open && <Viewer label={label} renderFull={renderFull} onClose={() => setOpen(false)} />}
    </>
  )
}

interface ViewerProps {
  label: string
  renderFull: (actualSize: boolean) => ReactNode
  onClose: () => void
}

function Viewer({ label, renderFull, onClose }: ViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [actualSize, setActualSize] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()

    // Hide key presses from the page's window-level shortcuts. Native behaviour
    // (Esc closes the dialog, Enter activates the focused button) is unaffected.
    const blockKeys = (e: KeyboardEvent) => e.stopPropagation()
    window.addEventListener('keydown', blockKeys, true)

    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', blockKeys, true)
      root.style.overflow = previousOverflow
    }
  }, [])

  // Closing through the dialog returns focus to the element that opened it
  const close = () => dialogRef.current?.close()

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-label={label}
      onClose={onClose}
      // React events bubble through portals to the choice/card that holds the content
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 m-0 h-screen max-h-none w-screen max-w-none bg-black/80 p-0 backdrop:bg-transparent"
    >
      <div
        className="flex h-full w-full overflow-auto px-4 py-14"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <button
          type="button"
          onClick={() => setActualSize((v) => !v)}
          aria-label={actualSize ? 'Fit to screen' : 'Enlarge'}
          className={`m-auto block shrink-0 rounded bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
            actualSize ? 'cursor-zoom-out' : 'cursor-zoom-in'
          }`}
        >
          {renderFull(actualSize)}
        </button>
      </div>
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        title="Close (Esc)"
        className="fixed right-4 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      >
        ✕
      </button>
    </dialog>,
    document.body
  )
}
