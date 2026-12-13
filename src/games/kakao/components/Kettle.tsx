import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { INGREDIENTS } from '../config/deck'
import type { Ingredient } from '../config/deck'
import styles from './Kakao.module.css'

interface Props {
  user: User
  label: string
  items: Ingredient[]
  active: boolean
  /** Gerade frisch hineingekommen (leuchtet kurz) */
  fresh?: Ingredient[]
}

/** Kessel eines Spielers: 5 Plätze, gesammelte Zutaten leuchten. */
export function Kettle({ user, label, items, active, fresh = [] }: Props) {
  return (
    <div className={`${styles.kettle} ${active ? styles.kettleActive : ''}`} style={{ '--seat': user.color } as CSSProperties}
      aria-label={`${label}: ${items.length} von 5 Zutaten`}>
      <span className={styles.kettleName}><span aria-hidden>{user.avatar}</span>{label}</span>
      <div className={styles.pot}>
        {INGREDIENTS.map((i) => {
          const has = items.includes(i.id)
          return (
            <span key={i.id + String(has)} title={i.name}
              className={[styles.slot, has ? styles.slotFull : '', has && fresh.includes(i.id) ? styles.slotNew : ''].join(' ')}>{i.emoji}</span>
          )
        })}
      </div>
    </div>
  )
}
