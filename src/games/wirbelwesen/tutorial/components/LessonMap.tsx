import { useRef } from 'react'
import type { Lesson } from '../types'
import { Funzel } from './Funzel'
import { PathLine } from './PathLine'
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
  const list = useRef<HTMLOListElement>(null)
  const doneRun = lessons.findIndex((l) => !stars.includes(l.id))
  return (
    <div className={styles.map}>
      <div className={styles.coach}>
        <Funzel size={70} mood={next ? 'talk' : 'happy'} />
        <p>{next ? 'Tipp auf die leuchtende Station!' : 'Alles geschafft – du bist Übungs-Meister!'}</p>
      </div>
      <div className={styles.pathWrap}>
        <ol className={styles.path} ref={list}>
          {lessons.map((l, k) => {
            const done = stars.includes(l.id)
            return (
              <li key={l.id} className={styles.stop}>
                <button type="button" data-station onClick={() => onPick(l.id)}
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
        {/* nach der Liste: ihr ref steht erst dann, wenn PathLine misst (z-index legt die Linie trotzdem dahinter) */}
        <PathLine list={list} done={doneRun < 0 ? lessons.length : doneRun} />
      </div>
    </div>
  )
}
