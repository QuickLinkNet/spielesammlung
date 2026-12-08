import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import styles from './PlayerChip.module.css'

interface Props {
  user: User
  /** gewonnene Platten */
  plates: number
  goal: number
  active: boolean
  /** rechte Seite: Avatar außen rechts */
  mirrored?: boolean
}

/** Spieler in der Kopfzeile: Avatar, Name, Punkte für gewonnene Platten; leuchtet, wenn er dran ist. */
export function PlayerChip({ user, plates, goal, active, mirrored = false }: Props) {
  return (
    <div className={`${styles.chip} ${mirrored ? styles.mirrored : ''} ${active ? styles.active : ''}`} style={{ '--c': user.color } as CSSProperties}>
      <Avatar user={user} size={44} />
      <span className={styles.info}>
        <span className={styles.name}>{user.name}</span>
        <span className={styles.dots} aria-label={`${plates} von ${goal} Platten`}>
          {Array.from({ length: goal }, (_, k) => <i key={k} className={k < plates ? styles.won : ''} />)}
        </span>
      </span>
    </div>
  )
}
