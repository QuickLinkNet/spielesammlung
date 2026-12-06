import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import styles from './RocketTrack.module.css'

interface Props {
  player: User
  progress: number
  goal: number
  active: boolean
}

/** Senkrechte Flugbahn: unten der Spieler, oben der Mond, die Rakete steigt mit jeder richtigen Antwort. */
export function RocketTrack({ player, progress, goal, active }: Props) {
  const ratio = Math.min(1, progress / goal)
  return (
    <div className={`${styles.track} ${active ? styles.active : ''}`} style={{ '--pc': player.color, '--ratio': ratio } as CSSProperties}
      role="img" aria-label={`${player.name}: ${progress} von ${goal}`}>
      <span className={styles.moon} aria-hidden>🌕</span>
      <div className={styles.sky}>
        <span className={styles.trail} aria-hidden />
        <span className={styles.rocket} aria-hidden>🚀</span>
      </div>
      <div className={styles.base}>
        <Avatar user={player} size={40} />
        <span className={styles.count}>{progress}/{goal}</span>
      </div>
    </div>
  )
}
