import type { User } from '../../../core/types'
import { TREASURES } from '../model/map'
import styles from './Hunt.module.css'

interface Props {
  users: User[]
  found: number[]
  active: number | null
}

/** Wer hat schon wie viele Schätze gefunden? */
export function HuntScores({ users, found, active }: Props) {
  return (
    <div className={styles.scores}>
      {users.map((u, i) => (
        <span key={u.id} className={`${styles.score} ${i === active ? styles.active : ''}`}>
          {u.avatar} {u.name}: {found[i]}/{TREASURES} 💰
        </span>
      ))}
    </div>
  )
}
