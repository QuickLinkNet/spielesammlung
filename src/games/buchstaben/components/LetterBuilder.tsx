import { useState } from 'react'
import styles from './LetterBuilder.module.css'

interface Props {
  word: string
  tiles: string[]
  /** Falscher Buchstabe angetippt – wird nur gezählt, das Wort bleibt offen */
  onSlip: () => void
  onDone: () => void
  disabled: boolean
}

/** Wort aus gemischten Buchstaben bauen: richtiger Buchstabe springt in die nächste Lücke, falscher wackelt. */
export function LetterBuilder({ word, tiles, onSlip, onDone, disabled }: Props) {
  const [used, setUsed] = useState<number[]>([])
  // n wechselt bei jedem Fehlgriff, damit die Wackel-Animation auch beim selben Knopf neu startet.
  const [shake, setShake] = useState<{ i: number; n: number } | null>(null)
  const built = used.map((i) => tiles[i]).join('')

  const tap = (i: number) => {
    if (disabled || used.includes(i)) return
    // Gleiche Buchstaben sind austauschbar – es zählt nur der Buchstabe, nicht welche Kachel.
    if (tiles[i] !== word[built.length]) {
      setShake((prev) => ({ i, n: (prev?.n ?? 0) + 1 }))
      onSlip()
      return
    }
    const next = [...used, i]
    setUsed(next)
    setShake(null)
    if (next.length === word.length) onDone()
  }

  return (
    <div className={styles.builder}>
      <div className={styles.slots} aria-label={`Gebaut: ${built || 'noch nichts'}`}>
        {word.split('').map((_, i) => (
          <span key={i} className={`${styles.slot} ${i < built.length ? styles.filled : ''}`} aria-hidden>{built[i] ?? ''}</span>
        ))}
      </div>
      <div className={styles.tiles} role="group" aria-label="Buchstaben">
        {tiles.map((letter, i) => (
          <button key={shake?.i === i ? `${i}-${shake.n}` : i} type="button" disabled={disabled || used.includes(i)}
            className={`${styles.tile} ${shake?.i === i ? styles.shake : ''}`} onClick={() => tap(i)}>
            {letter}
          </button>
        ))}
      </div>
    </div>
  )
}
