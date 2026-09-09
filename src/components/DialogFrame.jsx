import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useBodyScrollLock, useReducedMotionPreference } from '../hooks/useMotionPreferences'
import './DialogFrame.css'

export default function DialogFrame({ open, onClose, titleId, descriptionId, children, className = '', initialFocusRef }) {
  const dialogRef = useRef(null)
  const panelRef = useRef(null)
  const returnFocus = useRef(null)
  const reduced = useReducedMotionPreference()
  useBodyScrollLock(open)

  useEffect(() => {
    const dialog = dialogRef.current
    const panel = panelRef.current
    if (!dialog || !panel) return
    let stopped = false
    let animation
    if (open) {
      if (!dialog.open) {
        returnFocus.current = document.activeElement
        dialog.showModal()
      }
      initialFocusRef?.current?.focus({ preventScroll: true })
      if (!reduced && panel.animate) {
        animation = panel.animate(
          [{ transform: 'translate3d(70px,0,0)', opacity: 0 }, { transform: 'translate3d(0,0,0)', opacity: 1 }],
          { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' },
        )
      }
    } else if (dialog.open) {
      const close = () => {
        if (stopped) return
        dialog.close()
        if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true })
      }
      if (!reduced && panel.animate) {
        animation = panel.animate(
          [{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(45px,0,0)', opacity: 0 }],
          { duration: 220, easing: 'ease-in', fill: 'both' },
        )
        animation.finished.then(close).catch(() => {})
      } else close()
    }
    return () => { stopped = true; animation?.cancel() }
  }, [open, reduced, initialFocusRef])

  if (typeof document === 'undefined') return null
  return createPortal(
    <dialog
      ref={dialogRef}
      className={'portfolio-dialog ' + className}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <div ref={panelRef} className="portfolio-dialog-panel">{children}</div>
    </dialog>,
    document.body,
  )
}
