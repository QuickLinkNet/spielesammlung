import type { Lesson } from '../types'
import { Funzel } from './Funzel'
import styles from './LessonMap.module.css'

interface Props {
  lessons: readonly Lesson[]
  stars: readonly string[]
  /** pulsiert (nächste noch nicht geschaffte) */
  next: string | null
  onPick: (id: string) => void
}

/** Pfad mit Stationen: geschaffte mit Stern, die nächste pulsiert, jede ist (wieder) spielbar. */
export function LessonMap({ lessons, stars, next, onPick }: Props) {
  return (
    <div className={styles.map}>
      <div className={styles.coach}>
        <Funzel size={70} mood={next ? 'talk' : 'happy'} />
        <p>{next ? 'Tipp auf die leuchtende Station!' : 'Alles geschafft – du bist Übungs-Meister!'}</p>
      </div>
      <ol className={styles.path}>
        {lessons.map((l, k) => {
          const done = stars.includes(l.id)
          return (
            <li key={l.id} className={styles.stop}>
              <button type="button" onClick={() => onPick(l.id)}
                className={`${styles.station} ${done ? styles.done : ''} ${next === l.id ? styles.next : ''}`}
                aria-label={`${k + 1}. ${l.titel}${done ? ' – geschafft' : ''}`}>
                <span className={styles.icon} aria-hidden>{l.icon}</span>
                <span className={styles.num} aria-hidden>{k + 1}</span>
                {done && <span className={styles.star} aria-hidden>⭐</span>}
              </button>
              <span className={styles.label}>{l.titel}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
