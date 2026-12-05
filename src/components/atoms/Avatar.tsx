import type { User } from '../../core/types'
import styles from './Avatar.module.css'

interface Props {
  user: Pick<User, 'avatar' | 'color'> & { name?: string }
  size?: number
}

export function Avatar({ user, size = 64 }: Props) {
  return (
    <span
      className={styles.avatar}
      style={{ background: user.color, width: size, height: size, fontSize: size * 0.58 }}
      role="img"
      aria-label={user.name ?? ''}
    >
      {user.avatar}
    </span>
  )
}
