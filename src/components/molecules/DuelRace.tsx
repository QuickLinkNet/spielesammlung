import type { CSSProperties } from 'react'
import type { User } from '../../core/types'
import styles from './DuelRace.module.css'

interface Props {
  racers: { user: User; solved: number }[]
  goal: number
  meId: number
}

/** Mini-Rennbahn für die Kopfzeile: jeder Spieler als Figur auf dem Weg zur 🏁. */
export function DuelRace({ racers, goal, meId }: Props) {
  return (
    <span className={styles.race} aria-label={racers.map((r) => `${r.user.name} ${r.solved} von ${goal}`).join(', ')}>
      {racers.map(({ user, solved }) => (
        <span key={user.id} className={`${styles.lane} ${user.id === meId ? styles.me : ''}`}>
          <span className={styles.track} style={{ '--done': Math.min(1, solved / goal), '--color': user.color } as CSSProperties}>
            <span className={styles.runner} aria-hidden>{user.avatar}</span>
          </span>
          <span className={styles.count}>{solved}/{goal}</span>
        </span>
      ))}
    </span>
  )
}
