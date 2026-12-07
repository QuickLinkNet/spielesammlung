import { speak } from '../../../core/speech'
import { needEmoji, wishSentence } from '../model/catalog'
import type { Creature } from '../model/catalog'
import type { Progress } from '../model/residents'
import styles from './Overlay.module.css'

interface Props {
  wish: Creature | null
  progress: Progress[]
}

/** Der nächste Gast und sein Wunsch – als Bilder; Antippen liest ihn vor. */
export function WishCard({ wish, progress }: Props) {
  if (!wish) {
    return (
      <button type="button" className={styles.wish} onClick={() => speak('Alle Tiere wohnen auf deiner Insel. Super!')}>
        <span className={styles.wishEmoji} aria-hidden>🎉</span>
        <span className={styles.bubble}><b>Alle Tiere sind da!</b></span>
      </button>
    )
  }
  return (
    <button type="button" className={styles.wish} onClick={() => speak(wishSentence(wish))} aria-label={wishSentence(wish)}>
      <span className={styles.wishEmoji} aria-hidden>{wish.emoji}</span>
      <span className={styles.bubble}>
        {progress.map(({ need, have }) => (
          <span key={need.what} className={`${styles.need} ${have >= need.n ? styles.done : ''}`}>
            <span aria-hidden>{needEmoji(need.what)}</span>
            <small>{have}/{need.n}</small>
          </span>
        ))}
        <span className={styles.speaker} aria-hidden>🔊</span>
      </span>
    </button>
  )
}
