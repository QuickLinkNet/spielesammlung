import type { CSSProperties } from 'react'
import type { User } from '../../core/types'
import { Avatar } from '../atoms/Avatar'
import styles from './PlayerCard.module.css'

interface Props {
  player: User
  stars?: number
  compact?: boolean
  onClick: () => void
  delay?: number
}

export function PlayerCard({ player, stars, compact = false, onClick, delay = 0 }: Props) {
  return (
    <button
      type="button"
      className={`${styles.card} ${compact ? styles.compact : ''}`}
      style={{ '--pc': player.color, animationDelay: `${delay}s` } as CSSProperties}
      onClick={onClick}
    >
      <Avatar user={player} size={compact ? 48 : 112} />
      <span className={styles.name}>{player.name}</span>
      {stars !== undefined && <span className={styles.stars}>⭐ {stars}</span>}
    </button>
  )
}
