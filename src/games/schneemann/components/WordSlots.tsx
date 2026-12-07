import { SpeakButton } from '../../../components/atoms/SpeakButton'
import styles from './Snow.module.css'

interface Props {
  /** Buchstabe oder null (verdeckt) */
  slots: (string | null)[]
  /** Bild-Hilfe (oder am Ende zur Auflösung) */
  emoji?: string | null
  /** ganzes Wort zum Vorlesen (nur wenn aufgelöst) */
  reveal?: string | null
  /** Rundenende: verdeckte Buchstaben blass zeigen */
  solution?: string | null
}

/** Die Buchstaben-Kästchen. Neu aufgedeckte hüpfen kurz. */
export function WordSlots({ slots, emoji, reveal, solution }: Props) {
  const sol = solution ? [...solution] : null
  return (
    <div className={styles.word}>
      {emoji && <span className={styles.wordEmoji} aria-hidden>{emoji}</span>}
      <ol className={styles.slots} aria-label={slots.map((s) => s ?? 'Lücke').join(' ')}>
        {slots.map((ch, i) => (
          <li key={i} className={`${styles.slot} ${ch ? styles.filled : ''} ${!ch && sol ? styles.missed : ''}`}>
            {ch ?? (sol ? sol[i] : '')}
          </li>
        ))}
      </ol>
      {reveal && <SpeakButton text={reveal} />}
    </div>
  )
}
