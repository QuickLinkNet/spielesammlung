import { useCallback, useState } from 'react'
import type { CSSProperties } from 'react'
import { playSound } from '../../../core/sound'
import { GameHud } from '../../../components/organisms/GameHud'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { BoardRoundProps } from '../../sdk/board/BoardGame'
import { useBotTurn } from '../../sdk/board/useBotTurn'
import { COLS, ROWS, botMove, drop, emptyGrid, isFull, winnerOf } from '../model/grid'
import type { Grid } from '../model/grid'
import styles from './ConnectRound.module.css'

/** Spalte antippen → Chip fällt. Vier in einer Reihe (auch schräg) gewinnt. */
export function ConnectRound({ seats, round, onDone, onBack }: BoardRoundProps<null>) {
  const [grid, setGrid] = useState<Grid>(emptyGrid)
  const [turn, setTurn] = useState<0 | 1>(((round + 1) % 2) as 0 | 1)
  const [last, setLast] = useState<number | null>(null)
  const win = winnerOf(grid)
  const over = !!win || isFull(grid)
  const seat = seats[turn]
  const bot = seat.bot

  const play = useCallback((col: number) => {
    if (over) return
    const res = drop(grid, col, turn)
    if (!res) return
    setGrid(res.grid)
    setLast(res.index)
    const w = winnerOf(res.grid)
    if (w) { playSound('right'); onDone([seats[w.player].user.id]) }
    else if (isFull(res.grid)) onDone([])
    else { playSound('pop'); setTurn((1 - turn) as 0 | 1) }
  }, [grid, over, turn, seats, onDone])

  useBotTurn(!over && bot !== null, useCallback(() => bot && play(botMove(grid, turn, bot)), [bot, grid, turn, play]), 900)

  return (
    <PageLayout width="full" header={<GameHud title="🔴🟡 Vier in einer Reihe" current={seat.user} multi onBack={onBack}
      status={win ? `🏆 ${seats[win.player].user.name} gewinnt!` : over ? '🤝 Unentschieden!' : undefined} />}>
      <div className={styles.wrap}>
        <div className={styles.players}>
          {seats.map((s, i) => (
            <span key={s.user.id} className={`${styles.player} ${i === turn && !over ? styles.active : ''}`}>
              <span className={styles.chip} style={{ background: s.user.color }}>{s.user.avatar}</span> {s.user.name}
            </span>
          ))}
        </div>
        <div className={styles.board} style={{ '--cols': COLS, '--rows': ROWS } as CSSProperties}>
          {Array.from({ length: COLS }, (_, col) => (
            <button key={col} type="button" className={styles.column} aria-label={`Spalte ${col + 1}`}
              disabled={over || bot !== null || grid[col] !== null} onClick={() => play(col)}>
              {Array.from({ length: ROWS }, (_, row) => {
                const i = row * COLS + col
                const owner = grid[i] === null ? null : seats[grid[i]!].user
                return (
                  <span key={row} className={`${styles.hole} ${win?.line.includes(i) ? styles.win : ''}`}>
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
    </PageLayout>
  )
}
