import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import { SCORING } from '../config/balance'
import styles from './PlayerChip.module.css'

interface Props {
  user: User
  /** gewonnene Platten */
  plates: number
  goal: number
  active: boolean
  /** Würfe übrig als kleine Kugeln (null = ohne Wurf-Zähler) */
  throwsLeft?: number | null
  /** rechte Seite: Avatar außen rechts */
  mirrored?: boolean
}

/** Spieler in der Kopfzeile: Avatar, Name, Punkte für gewonnene Platten; leuchtet, wenn er dran ist. */
export function PlayerChip({ user, plates, goal, active, throwsLeft = null, mirrored = false }: Props) {
  return (
    <div className={`${styles.chip} ${mirrored ? styles.mirrored : ''} ${active ? styles.active : ''}`} style={{ '--c': user.color } as CSSProperties}>
      <Avatar user={user} size={44} />
      <span className={styles.info}>
        <span className={styles.name}>{user.name}</span>
        <span className={styles.dots} aria-label={`${plates} von ${goal} Platten`}>
          {Array.from({ length: goal }, (_, k) => <i key={k} className={k < plates ? styles.won : ''} />)}
        </span>
        {throwsLeft !== null && (
          // alle Würfe als Kugeln: geworfene sind leer; die letzten 3 werden orange und pulsieren, der letzte rot
          <span className={`${styles.throws} ${throwsLeft <= 3 ? styles.few : ''} ${throwsLeft <= 1 ? styles.last : ''}`}
            aria-label={`noch ${throwsLeft} Würfe`}>
            {Array.from({ length: SCORING.throwsPerSide }, (_, k) => <i key={k} className={k < throwsLeft ? '' : styles.used} />)}
          </span>
        )}
      </span>
    </div>
  )
}
