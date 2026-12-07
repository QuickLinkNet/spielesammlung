import { speak } from '../../../core/speech'
import { Modal } from '../../../components/molecules/Modal'
import { CREATURES, needEmoji, wishSentence } from '../model/catalog'
import styles from './Overlay.module.css'

interface Props {
  residents: string[]
  onClose: () => void
}

/** Tier-Buch: wer wohnt schon hier, wer fehlt noch (mit Bild-Hinweis, was er sich wünscht). */
export function CreatureBook({ residents, onClose }: Props) {
  const home = new Set(residents)
  return (
    <Modal title={`🐾 Tier-Buch · ${home.size} von ${CREATURES.length}`} onClose={onClose} width={640}>
      <ul className={styles.book}>
        {CREATURES.map((c) => {
          const here = home.has(c.id)
          return (
            <li key={c.id}>
              <button type="button" className={`${styles.page} ${here ? styles.here : ''}`}
                onClick={() => speak(here ? `${c.title} wohnt schon hier.` : wishSentence(c))}>
                <span className={styles.pageEmoji} aria-hidden>{c.emoji}</span>
                <b>{c.name}</b>
                {!here && <small aria-hidden>{c.needs.map((n) => `${needEmoji(n.what)}×${n.n}`).join(' ')}</small>}
              </button>
            </li>
          )
        })}
      </ul>
    </Modal>
  )
}
