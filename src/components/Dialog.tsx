import { useLayoutEffect, useRef } from 'react'
import type { KeyboardEventHandler, ReactNode } from 'react'
import { X } from 'lucide-react'

interface DialogProps {
  children: ReactNode
  titleId: string
  onClose: () => void
  className?: string
  closeLabel?: string
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>
}

export function Dialog({ titleId, onClose, children, className = '', closeLabel = 'Cerrar', onKeyDown }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const element = ref.current!
    const previous = document.activeElement
    element.showModal()
    return () => {
      element.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className={`dialog ${className}`}
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose() }}
    >
      <button type="button" className="circle-button dialog-close" aria-label={closeLabel} onClick={onClose}>
        <X size={20} aria-hidden="true" />
      </button>
      {children}
    </dialog>
  )
}
