import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import { IconButton } from '../../../components/atoms/IconButton'
import styles from './MemoryHud.module.css'

interface Props {
  players: User[]
  scores: Record<number, number>
  turnUserId: number
  moves: number
  onBack: () => void
  /** Online: "Du bist dran" statt Name */
  meId?: number
}

export function MemoryHud({ players, scores, turnUserId, moves, onBack, meId }: Props) {
  const multi = players.length > 1
  const current = players.find((p) => p.id === turnUserId)
  let turnText = null
  if (multi && current) {
    const name = <b style={{ color: current.color }}>{current.name}</b>
    if (meId === undefined) turnText = <>{name} ist dran</>
    else if (meId === turnUserId) turnText = <b style={{ color: current.color }}>Du bist dran!</b>
    else turnText = <>Warte auf {name} …</>
  }

  return (
    <header className={styles.hud}>
      <div className={styles.row}>
        <IconButton label="Zurück" onClick={onBack}>⬅</IconButton>
        <ul className={styles.players}>
          {players.map((p) => (
            <li key={p.id} className={`${styles.player} ${multi && turnUserId === p.id ? styles.turn : ''}`}
              style={{ '--pc': p.color } as CSSProperties} aria-current={multi && turnUserId === p.id}>
              <Avatar user={p} size={38} />
              <span className={styles.name}>{p.name}</span>
              <span className={styles.score} aria-label={`${scores[p.id] ?? 0} ${(scores[p.id] ?? 0) === 1 ? 'Paar' : 'Paare'}`}>{scores[p.id] ?? 0}</span>
            </li>
          ))}
        </ul>
        <span className={styles.moves} aria-label={`${moves} Züge`}>🔁 {moves}</span>
      </div>
      {turnText && <p className={styles.turnText} key={`${turnUserId}-${moves}`} role="status">{turnText}</p>}
    </header>
  )
}
