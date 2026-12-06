import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import type { Item } from '../model/tasks'
import styles from './Necklace.module.css'

interface Props {
  player: User
  beads: Item[]
  goal: number
  active: boolean
}

/** Perlenkette eines Spielers: jede gelöste Aufgabe wird eine Perle. */
export function Necklace({ player, beads, goal, active }: Props) {
  return (
    <div className={`${styles.necklace} ${active ? styles.active : ''}`} style={{ '--pc': player.color } as CSSProperties}
      role="img" aria-label={`Kette von ${player.name}: ${beads.length} von ${goal} Perlen`}>
      <Avatar user={player} size={40} />
      <div className={styles.string}>
        {Array.from({ length: goal }, (_, i) => (
          <span key={i} className={`${styles.bead} ${beads[i] !== undefined ? styles.filled : ''}`}>{beads[i] ?? ''}</span>
        ))}
      </div>
    </div>
  )
}
