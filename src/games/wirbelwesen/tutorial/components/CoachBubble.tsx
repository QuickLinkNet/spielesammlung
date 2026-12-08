import { canSpeak } from '../../../../core/speech'
import { Funzel } from './Funzel'
import styles from './CoachBubble.module.css'

interface Props {
  text: string
  /** Tipp statt Auftrag: andere Farbe, 💡 */
  tip: string | null
  index: number
  steps: number
  /** zählt hoch – Blase springt neu herein */
  n: number
  onRepeat: () => void
}

/** Funzel mit Sprechblase oben über dem Spiel: Satz (≤ 8 Wörter), 🔊 zum Wiederholen, Punkte = Schritte. */
export function CoachBubble({ text, tip, index, steps, n, onRepeat }: Props) {
  return (
    <div className={styles.coach} role="status" aria-live="polite">
      <Funzel size={64} />
      <div key={`${n}-${tip ?? ''}`} className={`${styles.bubble} ${tip ? styles.tip : ''}`}>
        <p className={styles.text}>{tip ? `💡 ${tip}` : text}</p>
        <div className={styles.row}>
          <span className={styles.dots} aria-label={`Schritt ${index + 1} von ${steps}`}>
            {Array.from({ length: steps }, (_, k) => (
              <i key={k} className={k < index ? styles.doneDot : k === index ? styles.nowDot : ''} />
            ))}
          </span>
          {canSpeak() && (
            <button type="button" className={styles.speak} onClick={onRepeat} aria-label="Nochmal vorlesen">🔊</button>
          )}
        </div>
      </div>
    </div>
  )
}
