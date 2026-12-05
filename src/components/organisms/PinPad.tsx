import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { User } from '../../core/types'
import { PIN_LENGTH } from '../../core/defaults'
import { Avatar } from '../atoms/Avatar'
import { IconButton } from '../atoms/IconButton'
import { Keypad } from '../molecules/Keypad'
import { PinDots } from '../molecules/PinDots'
import styles from './PinPad.module.css'

interface Props {
  user: Pick<User, 'name' | 'avatar' | 'color'>
  title?: string
  hint?: string
  /** Liefert eine Fehlermeldung oder null bei Erfolg */
  onSubmit: (pin: string) => Promise<string | null>
  onCancel: () => void
}

/** Geheimzahl-Eingabe: prüft automatisch nach der 4. Ziffer. Tastatur geht auch. */
export function PinPad({ user, title, hint = 'Tippe deine Geheimzahl', onSubmit, onCancel }: Props) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [shake, setShake] = useState(0)
  const submitRef = useRef(onSubmit)
  useEffect(() => { submitRef.current = onSubmit }, [onSubmit])

  const submit = async (value: string) => {
    setBusy(true)
    const err = await submitRef.current(value)
    if (err) {
      setError(err)
      setShake((s) => s + 1)
      setPin('')
    }
    setBusy(false)
  }

  const digit = (d: string) => {
    if (busy || pin.length >= PIN_LENGTH) return
    const next = pin + d
    setError(null)
    setPin(next)
    if (next.length === PIN_LENGTH) void submit(next)
  }
  const back = () => !busy && setPin((p) => p.slice(0, -1))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) digit(e.key)
      else if (e.key === 'Backspace') back()
      else if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={styles.pad} style={{ '--accent': user.color } as CSSProperties}>
      <IconButton label="Abbrechen" size="md" className={styles.close} onClick={onCancel}>✕</IconButton>
      <Avatar user={user} size={88} />
      <h2 className={styles.name}>{title ?? `Hallo ${user.name}!`}</h2>
      <PinDots length={PIN_LENGTH} filled={pin.length} shake={shake} />
      <p className={`${styles.hint} ${error ? styles.error : ''}`} role="status">{error ?? hint}</p>
      <Keypad onDigit={digit} onBack={back} disabled={busy} />
    </div>
  )
}
