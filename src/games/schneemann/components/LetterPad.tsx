import { memo } from 'react'
import { ALPHABET } from '../model/words'
import styles from './Snow.module.css'

interface Props {
  guessed: string[]
  /** Buchstaben, die im Wort vorkommen (richtig geraten) */
  hits: string[]
  disabled: boolean
  onLetter: (letter: string) => void
}

/** Große Buchstaben-Tasten. Richtige werden grün, falsche blass – man sieht, was schon probiert wurde. */
export const LetterPad = memo(function LetterPad({ guessed, hits, disabled, onLetter }: Props) {
  return (
    <div className={styles.pad} role="group" aria-label="Buchstaben">
      {ALPHABET.map((ch) => {
        const used = guessed.includes(ch)
        const hit = used && hits.includes(ch)
        return (
          <button key={ch} type="button" className={`${styles.key} ${used ? (hit ? styles.hit : styles.miss) : ''}`}
            disabled={disabled || used} onClick={() => onLetter(ch)}>
            {ch}
          </button>
        )
      })}
    </div>
  )
})
