import type { User } from '../../../core/types'
import { IconButton } from '../../../components/atoms/IconButton'
import { SoundToggle } from '../../../components/atoms/SoundToggle'
import type { Side } from '../model/types'
import { PlayerChip } from './PlayerChip'
import styles from './MatchHud.module.css'

interface Props {
  players: [User, User]
  score: [number, number]
  goal: number
  /** wer ist dran (null = Partie vorbei) */
  turn: Side | null
  /** Würfe übrig je Seite (null = ohne Wurf-Zähler, z. B. Übungswiese) */
  throwsLeft?: [number | null, number | null]
  onBack: () => void
  /** „Ziel: 3 Platten“ zeigen (frühe Übungs-Lektionen: aus) */
  showGoal?: boolean
  /** So stünde das Boccia-Finale jetzt (Kampf-Platten + zählende Platten) – null = nicht zeigen */
  standing?: [number, number] | null
}

/** Kopfzeile: Zurück · du · Ziel + „jetzt 2 : 1“ (Boccia-Finale) · Gegner · Ton. */
export function MatchHud({ players, score, goal, turn, throwsLeft = [null, null], onBack, showGoal = true, standing = null }: Props) {
  return (
    <header className={styles.hud}>
      <IconButton label="Zurück" onClick={onBack} className={styles.back}>⬅</IconButton>
      <PlayerChip user={players[0]} plates={score[0]} goal={goal} active={turn === 0} throwsLeft={throwsLeft[0]} />
      <span className={styles.mid}>
        {showGoal && <span className={styles.goal}>Ziel: {goal} Platten</span>}
        {standing && (
          <span className={styles.now} aria-label={`Wenn jetzt Schluss wäre: ${standing[0]} zu ${standing[1]}`}>
            📍 jetzt <b>{standing[0]} : {standing[1]}</b>
          </span>
        )}
      </span>
      <PlayerChip user={players[1]} plates={score[1]} goal={goal} active={turn === 1} throwsLeft={throwsLeft[1]} mirrored />
      <SoundToggle />
    </header>
  )
}
