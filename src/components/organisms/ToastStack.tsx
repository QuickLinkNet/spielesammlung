import type { ToastTone } from '../../core/feedback/context'
import styles from './ToastStack.module.css'

export interface ToastItem {
  id: number
  message: string
  tone: ToastTone
}

const ICON: Record<ToastTone, string> = { success: '✅', error: '⚠️', info: 'ℹ️' }

export function ToastStack({ toasts }: { toasts: ToastItem[] }) {
  return (
    <div className={styles.stack} aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`${styles.toast} ${styles[t.tone]}`} role={t.tone === 'error' ? 'alert' : 'status'}>
          <span aria-hidden>{ICON[t.tone]}</span> {t.message}
        </div>
      ))}
    </div>
  )
}
