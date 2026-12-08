import { Button } from '../../../../components/atoms/Button'
import { canSpeak } from '../../../../core/speech'
import type { Lesson } from '../types'
import { Funzel } from './Funzel'
import styles from './LessonCard.module.css'

interface Props {
  lesson: Lesson
  onGo: () => void
  onRepeat: () => void
  onBack: () => void
}

/** Begrüßung vor der Mission: Funzel sagt, worum es geht. „Los!“ startet den ersten Schritt. */
export function LessonIntro({ lesson, onGo, onRepeat, onBack }: Props) {
  return (
    <div className={styles.backdrop}>
      <section className={styles.card} aria-label={lesson.titel}>
        <Funzel size={110} />
        <h2 className={styles.title}><span aria-hidden>{lesson.icon}</span> {lesson.titel}</h2>
        <p className={styles.say}>{lesson.intro}</p>
        <div className={styles.actions}>
          <Button size="lg" color="var(--color-success)" onClick={onGo}>Los! 👆</Button>
          {canSpeak() && <Button variant="soft" onClick={onRepeat}>🔊 Nochmal hören</Button>}
          <Button variant="soft" onClick={onBack}>🗺️ Zur Karte</Button>
        </div>
      </section>
    </div>
  )
}
