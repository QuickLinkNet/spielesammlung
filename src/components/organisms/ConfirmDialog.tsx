import type { ConfirmOptions } from '../../core/feedback/context'
import { Button } from '../atoms/Button'
import { Modal } from '../molecules/Modal'
import styles from './ConfirmDialog.module.css'

interface Props extends ConfirmOptions {
  onClose: (ok: boolean) => void
}

export function ConfirmDialog({ title, message, confirmLabel = 'Ja', cancelLabel = 'Abbrechen', danger = false, big = false, onClose }: Props) {
  return (
    <Modal title={title} onClose={() => onClose(false)} width={420}>
      {message && <p className={styles.message}>{message}</p>}
      <div className={styles.actions}>
        <Button variant="soft" size={big ? 'lg' : 'md'} onClick={() => onClose(false)}>{cancelLabel}</Button>
        <Button color={danger ? 'var(--color-danger)' : undefined} size={big ? 'lg' : 'md'} onClick={() => onClose(true)} autoFocus>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
