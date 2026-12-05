import { useEffect, useState } from 'react'
import type { User } from '../../core/types'
import { Avatar } from '../atoms/Avatar'
import './pinpad.css'

const PIN_LENGTH = 4
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'ok']

interface Props {
  user: User
  /** Liefert eine Fehlermeldung oder null bei Erfolg */
  onSubmit: (pin: string) => Promise<string | null>
  onCancel: () => void
}

export function PinPad({ user, onSubmit, onCancel }: Props) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [shake, setShake] = useState(0)

  const press = (key: string) => {
    if (busy) return
    setError(null)
    if (key === 'back') setPin((p) => p.slice(0, -1))
    else if (key !== 'ok') setPin((p) => (p.length < PIN_LENGTH ? p + key : p))
  }

  // Bei der 4. Ziffer automatisch prüfen – Kinder müssen nicht noch "OK" finden.
  useEffect(() => {
    if (pin.length !== PIN_LENGTH) return
    let alive = true
    setBusy(true)
    onSubmit(pin).then((err) => {
      if (!alive || !err) return
      setError(err)
      setShake((s) => s + 1)
      setPin('')
      setBusy(false)
    })
    return () => { alive = false }
  }, [pin, onSubmit])

  // Tastatur am PC/Tablet mit Tastatur
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace') press('back')
      else if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="pinpad pop-in" style={{ ['--pc' as string]: user.color }}>
      <button className="pinpad__close" onClick={onCancel} aria-label="Zurück">✕</button>
      <Avatar player={user} size={96} />
      <h2 className="pinpad__name">Hallo {user.name}!</h2>
      <div key={shake} className={`pinpad__dots ${shake ? 'is-shaking' : ''}`} aria-label={`${pin.length} von 4 Ziffern`}>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <span key={i} className={`pinpad__dot ${i < pin.length ? 'is-filled' : ''}`} />
        ))}
      </div>
      <p className={`pinpad__hint ${error ? 'is-error' : ''}`}>{error ?? 'Tippe deine Geheimzahl'}</p>
      <div className="pinpad__keys">
        {KEYS.map((k) =>
          k === 'ok' ? (
            <span key={k} />
          ) : (
            <button key={k} className={`pinpad__key ${k === 'back' ? 'pinpad__key--back' : ''}`} onClick={() => press(k)}
              aria-label={k === 'back' ? 'Löschen' : k} disabled={busy}>
              {k === 'back' ? '⌫' : k}
            </button>
          ),
        )}
      </div>
    </div>
  )
}
