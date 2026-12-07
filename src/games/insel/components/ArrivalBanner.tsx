import { useEffect } from 'react'
import { findCreature } from '../model/catalog'
import styles from './Overlay.module.css'

interface Props {
  creatureId: string
  /** Neuer Sticker fürs Album? */
  sticker: boolean
  onDone: () => void
}

/** Großer Jubel, wenn ein Tier einzieht. Verschwindet von selbst. */
export function ArrivalBanner({ creatureId, sticker, onDone }: Props) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 3200)
    return () => window.clearTimeout(t)
  }, [creatureId, onDone])
  const c = findCreature(creatureId)
  if (!c) return null
  return (
    <button type="button" className={styles.arrival} onClick={onDone} aria-live="polite">
      <span className={styles.arrivalEmoji} aria-hidden>{c.emoji}</span>
      <b>{c.title} ist eingezogen!</b>
      {sticker && <small>✨ Neuer Sticker im Album</small>}
    </button>
  )
}
