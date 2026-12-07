import { useCallback, useState } from 'react'
import { playSound } from '../../../core/sound'
import { GameHud } from '../../../components/organisms/GameHud'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { BoardRoundProps } from '../../sdk/board/BoardGame'
import { useBotTurn } from '../../sdk/board/useBotTurn'
import { botMove, drop, emptyGrid, isFull, winnerOf } from '../model/grid'
import type { Grid } from '../model/grid'
import { ConnectBoard } from './ConnectBoard'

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
      <ConnectBoard players={seats.map((s) => s.user)} grid={grid} turn={over ? null : turn} line={win?.line ?? null}
        last={last} canPlay={!over && bot === null} onDrop={play} />
    </PageLayout>
  )
}
