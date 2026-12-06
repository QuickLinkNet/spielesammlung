import type { User } from '../../core/types'
import { IconButton } from '../atoms/IconButton'
import { SoundToggle } from '../atoms/SoundToggle'
import styles from './GameHud.module.css'

interface Props {
  /** Wird allein angezeigt (z. B. "🚀 Rechen-Rakete") */
  title: string
  current: User
  multi: boolean
  /** Kleines Abzeichen rechts, z. B. die Stufe */
  badge?: { icon: string; label: string }
  onBack: () => void
}

/** Kopfzeile für Aufgaben-Spiele: Zurück · wer ist dran · Stufe. */
export function GameHud({ title, current, multi, badge, onBack }: Props) {
  return (
    <header className={styles.hud}>
      <IconButton label="Zurück" onClick={onBack}>⬅</IconButton>
      <p className={styles.turn} key={current.id} role="status">
        {multi ? <><b style={{ color: current.color }}>{current.name}</b> ist dran</> : title}
      </p>
      <SoundToggle />
      {badge && <span className={styles.level}>{badge.icon} <span className={styles.levelText}>{badge.label}</span></span>}
    </header>
  )
}
