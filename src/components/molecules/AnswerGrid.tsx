import styles from './AnswerGrid.module.css'

type Value = string | number

interface Props<V extends Value> {
  choices: V[]
  answer: V
  picked: V | null
  /** ask = antippbar · right/wrong = Auflösung (richtige grün, falsch getippte rot) */
  phase: 'ask' | 'right' | 'wrong'
  onAnswer: (value: V) => void
  label?: string
}

/** Vier große Antwort-Knöpfe für Aufgaben-Spiele (Zahlen, Buchstaben …). */
export function AnswerGrid<V extends Value>({ choices, answer, picked, phase, onAnswer, label = 'Antworten' }: Props<V>) {
  const stateOf = (c: V) => {
    if (phase === 'ask') return ''
    if (c === answer) return styles.right
    if (c === picked) return styles.wrong
    return styles.dim
  }
  return (
    <div className={styles.grid} role="group" aria-label={label}>
      {choices.map((c) => (
        <button key={c} type="button" className={`${styles.answer} ${stateOf(c)}`}
          disabled={phase !== 'ask'} onClick={() => onAnswer(c)}>
          {c}
        </button>
      ))}
    </div>
  )
}
