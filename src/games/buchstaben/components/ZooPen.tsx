import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import styles from './ZooPen.module.css'

interface Props {
  player: User
  animals: string[]
  goal: number
  active: boolean
}

/** Gehege eines Spielers: gesammelte Tiere + freie Plätze bis zum vollen Zoo. */
export function ZooPen({ player, animals, goal, active }: Props) {
  return (
    <div className={`${styles.pen} ${active ? styles.active : ''}`} style={{ '--pc': player.color } as CSSProperties}
      role="img" aria-label={`Zoo von ${player.name}: ${animals.length} von ${goal} Tieren`}>
      <Avatar user={player} size={40} />
      <div className={styles.slots}>
        {Array.from({ length: goal }, (_, i) => (
          <span key={i} className={`${styles.slot} ${animals[i] ? styles.filled : ''}`}>{animals[i] ?? ''}</span>
        ))}
      </div>
    </div>
  )
}
