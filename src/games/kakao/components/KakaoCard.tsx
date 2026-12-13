import type { CSSProperties } from 'react'
import { cardInfo } from '../config/deck'
import type { Card } from '../config/deck'
import styles from './Kakao.module.css'

interface Props {
  /** null = Rückseite (Stapel) */
  card: Card | null
  small?: boolean
  /** Dreht sich beim Erscheinen um */
  flip?: boolean
  double?: boolean
  className?: string
  /** Zahl unten rechts (Stapelgröße) */
  count?: number
}

/** Eine Karte: Zutat, Kleckskater oder Rückseite (Kakaobohnen-Muster mit Kessel). */
export function KakaoCard({ card, small, flip, double, className = '', count }: Props) {
  const info = card ? cardInfo(card) : null
  const cls = [styles.card, small ? styles.small : '', flip ? styles.flip : '', card === 'kater' && flip ? styles.kater : '', double ? styles.double : '', className].join(' ')
  return (
    <div className={cls} role="img" aria-label={info ? info.name : 'Kartenstapel'} style={{ '--card': info?.color } as CSSProperties}>
      <div className={styles.inner}>
        {info ? (
          <>
            <div className={styles.face}>
              <span className={styles.emoji} aria-hidden>{info.emoji}</span>
              {!small && <span className={styles.cardName}>{info.name}</span>}
            </div>
            <div className={styles.back}><span className={styles.backIcon} aria-hidden>🫕</span></div>
          </>
        ) : (
          <div className={`${styles.back} ${styles.stackBack}`}><span className={styles.backIcon} aria-hidden>🫕</span></div>
        )}
      </div>
      {double && <span className={styles.doubleTag} aria-hidden>2×</span>}
      {count !== undefined && <span className={styles.count}>{count}</span>}
    </div>
  )
}
