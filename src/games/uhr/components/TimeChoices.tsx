import { labelOf, parseKey } from '../model/time'
import { ClockFace } from './ClockFace'
import styles from './Clock.module.css'

type Phase = 'ask' | 'right' | 'wrong'

interface Props {
  choices: string[]
  answer: string
  picked: string | null
  phase: Phase
  step: number
  /** words = "halb 4" antippen · clocks = die passende kleine Uhr antippen */
  look: 'words' | 'clocks'
  onAnswer: (key: string) => void
}

/** Vier Antworten – als Uhrzeit in Worten (mit Digital-Anzeige) oder als kleine Uhren. */
export function TimeChoices({ choices, answer, picked, phase, step, look, onAnswer }: Props) {
  const stateOf = (c: string) => {
    if (phase === 'ask') return ''
    if (c === answer) return styles.right
    if (c === picked) return styles.wrong
    return styles.dim
  }
  return (
    <div className={`${styles.choices} ${look === 'clocks' ? styles.clockChoices : ''}`} role="group" aria-label="Antworten">
      {choices.map((c) => {
        const t = parseKey(c)
        const words = labelOf(t, step)
        return (
          <button key={c} type="button" className={`${styles.choice} ${stateOf(c)}`} disabled={phase !== 'ask'}
            onClick={() => onAnswer(c)} aria-label={look === 'clocks' ? `Uhr ${words}` : words}>
            {look === 'clocks' ? (
              <span className={styles.mini}><ClockFace time={t} mini /></span>
            ) : (
              <>
                <span className={styles.words}>{words}</span>
                {words !== c && <span className={styles.digital}>{c}</span>}
              </>
            )}
          </button>
        )
      })}
    </div>
  )
}
