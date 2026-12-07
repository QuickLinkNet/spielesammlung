import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { COLS, ROWS } from '../model/grid'
import styles from './ConnectBoard.module.css'

interface Props {
  players: User[]
  grid: (number | null)[]
  turn: number | null
  line: readonly number[] | null
  /** Zuletzt gefallener Chip (Fall-Animation) */
  last: number | null
  canPlay: boolean
  onDrop: (col: number) => void
}

/** Vier-in-einer-Reihe-Brett: Spalte antippen, Chip fällt. Reine Anzeige – lokal und online gleich. */
export function ConnectBoard({ players, grid, turn, line, last, canPlay, onDrop }: Props) {
  return (
    <div className={styles.wrap}>
      <div className={styles.players}>
        {players.map((u, i) => (
          <span key={u.id} className={`${styles.player} ${i === turn ? styles.active : ''}`}>
            <span className={styles.chip} style={{ background: u.color }}>{u.avatar}</span> {u.name}
          </span>
        ))}
      </div>
      <div className={styles.board} style={{ '--cols': COLS, '--rows': ROWS } as CSSProperties}>
        {Array.from({ length: COLS }, (_, col) => (
          <button key={col} type="button" className={styles.column} aria-label={`Spalte ${col + 1}`}
            disabled={!canPlay || grid[col] !== null} onClick={() => onDrop(col)}>
            {Array.from({ length: ROWS }, (_, row) => {
              const i = row * COLS + col
              const owner = grid[i] === null ? null : players[grid[i]!]
              return (
                <span key={row} className={`${styles.hole} ${line?.includes(i) ? styles.win : ''}`}>
                  {owner && (
                    <span className={`${styles.chip} ${i === last ? styles.falling : ''}`}
                      style={{ background: owner.color, '--fall': row + 1 } as CSSProperties}>{owner.avatar}</span>
                  )}
                </span>
              )
            })}
          </button>
        ))}
      </div>
    </div>
  )
}
