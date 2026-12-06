import type { Item, PatternTask } from '../model/tasks'
import styles from './PatternRow.module.css'

interface Props {
  task: PatternTask
  /** Nach der Antwort: Lücke füllen; bei "explain" die Bausteine farbig gruppieren bzw. Schritte zeigen */
  phase: 'ask' | 'right' | 'wrong'
}

const fmtStep = (s: number) => (s > 0 ? `+${s}` : `−${Math.abs(s)}`)

/** Die Musterreihe. Nach einem Fehler sieht man, wie sie aufgebaut ist – das ist der eigentliche Lern-Moment. */
export function PatternRow({ task, phase }: Props) {
  const explain = phase === 'wrong'
  const shown: Item[] = task.items.map((x) => x ?? task.answer)
  return (
    <ol className={`${styles.row} ${task.step !== null ? styles.numbers : ''}`} aria-label="Muster">
      {shown.map((item, i) => {
        const isGap = i === task.gap
        const group = Math.floor(i / task.unit) % 2
        const cls = [
          styles.item,
          isGap ? styles.gap : '',
          isGap && phase !== 'ask' ? styles[phase] : '',
          explain && task.step === null ? styles[`group${group}`] : '',
          explain && task.step === null && i % task.unit === 0 ? styles.unitStart : '',
        ].join(' ')
        return (
          <li key={i} className={styles.cell}>
            {explain && task.step !== null && i > 0 && <span className={styles.step}>{fmtStep(task.step)}</span>}
            <span className={cls} aria-label={isGap && phase === 'ask' ? 'Lücke' : String(item)}>
              {isGap && phase === 'ask' ? '?' : item}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
