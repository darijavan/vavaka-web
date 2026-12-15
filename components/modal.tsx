'use client'

import { type CSSProperties, type ReactNode, useLayoutEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/navigation'

/**
 * A native modal dialog, open while it is mounted. `children` gets a function
 * that closes it; `onClosed` runs once it has faded out.
 */
export function Modal({
  className,
  label,
  style,
  duration = 150,
  closesOnResize = false,
  onClosed,
  children,
}: {
  className: string
  label: string
  style?: CSSProperties
  duration?: number
  closesOnResize?: boolean
  onClosed: () => void
  children: (close: () => void) => ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const close = () => ref.current?.close()

  // Before the effects of its content, which measure it.
  useLayoutEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    if (!closesOnResize) return
    const onResize = () => dialog.close()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [closesOnResize])

  return (
    // The keyboard closes it with Escape, which the browser handles.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events
    <dialog
      ref={ref}
      className={className}
      aria-label={label}
      style={style}
      onClose={(event) => {
        // Not a dialog opened from this one.
        if (event.target === ref.current) setTimeout(onClosed, prefersReducedMotion() ? 0 : duration)
      }}
      onClick={(event) => {
        // The backdrop belongs to the dialog element itself.
        if (event.target !== ref.current) return
        const box = ref.current.getBoundingClientRect()
        const { clientX: x, clientY: y } = event
        if (x < box.left || x > box.right || y < box.top || y > box.bottom) close()
      }}
    >
      {children(close)}
    </dialog>
  )
}
