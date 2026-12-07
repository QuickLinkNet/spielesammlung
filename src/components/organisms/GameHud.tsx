import type { ReactNode } from 'react'
import { useDuel } from '../../core/duel/context'
import type { User } from '../../core/types'
import { IconButton } from '../atoms/IconButton'
import { SoundToggle } from '../atoms/SoundToggle'
import { DuelRace } from '../molecules/DuelRace'
import styles from './GameHud.module.css'

interface Props {
  /** Wird allein angezeigt (z. B. "🚀 Rechen-Rakete") */
  title: string
  current: User
  multi: boolean
  /** Kleines Abzeichen rechts, z. B. die Stufe */
  badge?: { icon: string; label: string }
  /** Ersetzt "… ist dran", z. B. am Spielende "🏆 Thea gewinnt!" */
  status?: ReactNode
  onBack: () => void
}

/** Kopfzeile für Aufgaben-Spiele: Zurück · wer ist dran (im Duell: wie weit alle sind) · Stufe. */
export function GameHud({ title, current, multi, badge, status, onBack }: Props) {
  const duel = useDuel()
  return (
    <header className={styles.hud}>
      <IconButton label="Zurück" onClick={onBack}>⬅</IconButton>
      <p className={styles.turn} key={status ? 'status' : current.id} role="status">
        {status ?? (duel ? <DuelRace racers={duel.racers} goal={duel.goal} meId={duel.meId} />
          : multi ? <><b style={{ color: current.color }}>{current.name}</b> ist dran</> : title)}
      </p>
      <SoundToggle />
      {badge && <span className={styles.level}>{badge.icon} <span className={styles.levelText}>{badge.label}</span></span>}
    </header>
  )
}
