import type { ReactNode } from 'react'
import { MAX_WRONG } from '../model/rules'
import type { RoundStatus } from '../model/rules'
import { LetterPad } from './LetterPad'
import { Snowman } from './Snowman'
import { WordSlots } from './WordSlots'
import styles from './Snow.module.css'

interface Props {
  slots: (string | null)[]
  guessed: string[]
  status: RoundStatus
  /** Bild-Hilfe; am Ende immer */
  emoji: string | null
  /** Auflösung nach Rundenende */
  solution: string | null
  canGuess: boolean
  onLetter: (letter: string) => void
  /** Zeile über dem Schneemann, z. B. "Thea rät …" */
  message: ReactNode
  /** Statt Tasten (z. B. für wer sich das Wort ausgedacht hat) */
  footer?: ReactNode
}

/** Schneemann + Wort + Tasten – allein und online gleich. */
export function GuessBoard({ slots, guessed, status, emoji, solution, canGuess, onLetter, message, footer }: Props) {
  const hits = slots.filter((s): s is string => s !== null)
  const wrong = guessed.filter((g) => !hits.includes(g) && (solution === null || ![...solution].includes(g))).length
  return (
    <div className={styles.arena}>
      <div className={styles.stage}>
        <p className={styles.status} aria-live="polite">{message}</p>
        <Snowman wrong={Math.min(wrong, MAX_WRONG)} status={status} />
      </div>
      <div className={styles.side}>
        <WordSlots slots={slots} emoji={emoji} solution={status === 'raten' ? null : solution}
          reveal={status === 'raten' ? null : solution?.toLowerCase() ?? null} />
        {footer ?? <LetterPad guessed={guessed} hits={hits} disabled={!canGuess || status !== 'raten'} onLetter={onLetter} />}
      </div>
    </div>
  )
}
