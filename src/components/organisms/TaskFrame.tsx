import type { CSSProperties, ReactNode } from 'react'
import styles from './TaskFrame.module.css'

interface Props {
  /** Farbe des Spielers, der dran ist */
  color: string
  hint?: string
  /** Gemeinsam für alle Aufgaben-Spiele: Lob oder Erklärung unter der Aufgabe */
  feedback: { phase: 'ask' | 'right' | 'wrong'; text: ReactNode }
  /** Aufgabe (oben) */
  children: ReactNode
  /** Antworten (unten) */
  answers?: ReactNode
}

/** Rahmen einer Aufgabe: farbiger Rand (wer dran ist), Hinweis, Aufgabe, Rückmeldung, Antworten. */
export function TaskFrame({ color, hint, feedback, children, answers }: Props) {
  return (
    <section className={styles.card} style={{ '--pc': color } as CSSProperties} aria-live="polite">
      {hint && <p className={styles.hint}>{hint}</p>}
      {children}
      <p className={`${styles.feedback} ${feedback.phase !== 'ask' ? styles[feedback.phase] : ''}`} role="status">
        {feedback.phase !== 'ask' && feedback.text}
      </p>
      {answers}
    </section>
  )
}
