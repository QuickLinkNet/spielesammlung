import type { User } from '../../../core/types'
import { IconButton } from '../../../components/atoms/IconButton'
import type { RocketLevel } from '../model/levels'
import styles from './RocketHud.module.css'

interface Props {
  current: User
  level: RocketLevel
  multi: boolean
  onBack: () => void
}

export function RocketHud({ current, level, multi, onBack }: Props) {
  return (
    <header className={styles.hud}>
      <IconButton label="Zurück" onClick={onBack}>⬅</IconButton>
      <p className={styles.turn} key={current.id} role="status">
        {multi ? <><b style={{ color: current.color }}>{current.name}</b> ist dran</> : '🚀 Rechen-Rakete'}
      </p>
      <span className={styles.level}>{level.icon} <span className={styles.levelText}>{level.label}</span></span>
    </header>
  )
}
