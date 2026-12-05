import type { GameDefinition } from '../../games/sdk/types'
import { Switch } from '../atoms/Switch'
import styles from './GameToggleList.module.css'

interface Props {
  games: GameDefinition[]
  disabled: string[]
  onToggle: (id: string, visible: boolean) => void
}

export function GameToggleList({ games, disabled, onToggle }: Props) {
  return (
    <ul className={styles.list}>
      {games.map((g) => (
        <li key={g.id} className={styles.row}>
          <span className={styles.emoji} aria-hidden>{g.emoji}</span>
          <span className={styles.name}>
            {g.title} <span className={styles.sub}>· {g.status === 'ready' ? 'fertig' : 'kommt bald'}</span>
          </span>
          <Switch label={`${g.title} anzeigen`} checked={!disabled.includes(g.id)} onChange={(on) => onToggle(g.id, on)} />
        </li>
      ))}
    </ul>
  )
}
