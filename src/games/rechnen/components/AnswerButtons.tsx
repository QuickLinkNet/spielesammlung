import type { RocketPhase } from '../model/types'
import styles from './AnswerButtons.module.css'

interface Props {
  choices: number[]
  answer: number
  picked: number | null
  phase: RocketPhase
  onAnswer: (value: number) => void
}

/** Vier große Antwort-Knöpfe; nach dem Tippen färben sie sich richtig/falsch. */
export function AnswerButtons({ choices, answer, picked, phase, onAnswer }: Props) {
  const stateOf = (c: number) => {
    if (phase === 'ask') return ''
    if (c === answer) return styles.right
    if (c === picked) return styles.wrong
    return styles.dim
  }
  return (
    <div className={styles.grid} role="group" aria-label="Antworten">
      {choices.map((c) => (
        <button key={c} type="button" className={`${styles.answer} ${stateOf(c)}`}
          disabled={phase !== 'ask'} onClick={() => onAnswer(c)}>
          {c}
        </button>
      ))}
    </div>
  )
}
