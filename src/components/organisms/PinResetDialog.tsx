import { useState } from 'react'
import type { User } from '../../core/types'
import { PinPad } from './PinPad'
import styles from './PinResetDialog.module.css'

interface Props {
  account: User
  /** Liefert Fehlermeldung oder null */
  onSave: (pin: string) => Promise<string | null>
  onCancel: () => void
}

/** Neue PIN vergeben: zweimal eintippen, damit sich niemand vertippt. */
export function PinResetDialog({ account, onSave, onCancel }: Props) {
  const [first, setFirst] = useState<string | null>(null)

  const handle = async (pin: string) => {
    if (first === null) {
      setFirst(pin)
      return null
    }
    if (pin !== first) {
      setFirst(null)
      return 'Die beiden PINs waren verschieden. Nochmal von vorn.'
    }
    return onSave(pin)
  }

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-label={`Neue PIN für ${account.name}`}>
      <PinPad
        key={first === null ? 'first' : 'second'}
        user={account}
        title={`Neue PIN für ${account.name}`}
        hint={first === null ? 'Neue Geheimzahl eintippen' : 'Zur Sicherheit nochmal eintippen'}
        onSubmit={handle}
        onCancel={onCancel}
      />
    </div>
  )
}
