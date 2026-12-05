import { useEffect } from 'react'
import type { ReactNode } from 'react'
import styles from './Modal.module.css'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  width?: number
}

/** Dialog über dem Inhalt; Escape oder Klick daneben schließt. */
export function Modal({ title, onClose, children, width = 480 }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className={styles.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-label={title} style={{ maxWidth: width }}>
        <h2 className={styles.title}>{title}</h2>
        {children}
      </div>
    </div>
  )
}
