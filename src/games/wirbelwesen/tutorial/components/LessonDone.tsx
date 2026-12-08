import { Button } from '../../../../components/atoms/Button'
import type { Lesson } from '../types'
import { Funzel } from './Funzel'
import styles from './LessonCard.module.css'

interface Props {
  lesson: Lesson
  hasNext: boolean
  onNext: () => void
  onAgain: () => void
  onMap: () => void
}

/** Geschafft: großer Stern, Funzel hüpft, Lob. Weiter zur nächsten Lektion, nochmal oder zur Karte. */
export function LessonDone({ lesson, hasNext, onNext, onAgain, onMap }: Props) {
  return (
    <div className={styles.backdrop}>
      <section className={styles.card} aria-label="Geschafft">
        <div className={styles.starRow}>
          <span className={styles.bigStar} aria-hidden>⭐</span>
          <Funzel size={96} mood="happy" />
        </div>
        <h2 className={styles.title}>{lesson.lob}</h2>
        <p className={styles.say}>Ein Stern für „{lesson.titel}“!</p>
        <div className={styles.actions}>
          {hasNext
            ? <Button size="lg" color="var(--color-success)" onClick={onNext}>Nächste Übung ➡️</Button>
            : <Button size="lg" color="var(--color-success)" onClick={onMap}>🗺️ Zur Karte</Button>}
          <Button variant="soft" onClick={onAgain}>🔁 Nochmal</Button>
          {hasNext && <Button variant="soft" onClick={onMap}>🗺️ Zur Karte</Button>}
        </div>
      </section>
    </div>
  )
}
