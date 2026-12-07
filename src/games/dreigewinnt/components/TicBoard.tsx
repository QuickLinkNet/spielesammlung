import type { User } from '../../../core/types'
import styles from './TicBoard.module.css'

interface Props {
  /** Spieler nach Index (Feldwert 0/1) */
  players: User[]
  board: (number | null)[]
  /** Wer ist dran (Index) – null nach Spielende */
  turn: number | null
  line: readonly number[] | null
  /** Darf an diesem Gerät gerade gesetzt werden? */
  canPlay: boolean
  onPlace: (index: number) => void
}

/** Drei-gewinnt-Brett: Spielerleiste + 9 Felder. Reine Anzeige – lokal (gegen die Eule) und online gleich. */
export function TicBoard({ players, board, turn, line, canPlay, onPlace }: Props) {
  return (
    <div className={styles.wrap}>
      <div className={styles.players}>
        {players.map((u, i) => (
          <span key={u.id} className={`${styles.player} ${i === turn ? styles.active : ''}`} style={{ borderColor: u.color }}>
            <span className={styles.piece} style={{ background: u.color }}>{u.avatar}</span> {u.name}
          </span>
        ))}
      </div>
      <div className={styles.board} role="grid" aria-label="Spielbrett">
        {board.map((c, i) => {
          const owner = c === null ? null : players[c]
          return (
            <button key={i} type="button" className={`${styles.cell} ${line?.includes(i) ? styles.win : ''}`}
              disabled={c !== null || !canPlay} onClick={() => onPlace(i)}
              aria-label={owner ? `Feld ${i + 1}: ${owner.name}` : `Feld ${i + 1} frei`}>
              {owner && <span className={styles.piece} style={{ background: owner.color }}>{owner.avatar}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
