import { useCallback, useState } from 'react'
import { playSound } from '../../../core/sound'
import { GameHud } from '../../../components/organisms/GameHud'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { BoardRoundProps } from '../../sdk/board/BoardGame'
import { useBotTurn } from '../../sdk/board/useBotTurn'
import { botMove, emptyBoard, isFull, winnerOf } from '../model/board'
import type { Board } from '../model/board'
import { TicBoard } from './TicBoard'

/** Eine Partie: abwechselnd tippen, wer zuerst drei in einer Reihe hat, gewinnt. Anfang wechselt jede Runde. */
export function TicRound({ seats, round, onDone, onBack }: BoardRoundProps<null>) {
  const [board, setBoard] = useState<Board>(emptyBoard)
  const [turn, setTurn] = useState<0 | 1>(((round + 1) % 2) as 0 | 1)
  const win = winnerOf(board)
  const over = !!win || isFull(board)
  const seat = seats[turn]

  const place = useCallback((i: number) => {
    if (board[i] !== null || over) return
    const next = [...board]
    next[i] = turn
    setBoard(next)
    const w = winnerOf(next)
    if (w) { playSound('right'); onDone([seats[w.player].user.id]) }
    else if (isFull(next)) { playSound('wrong'); onDone([]) }
    else { playSound('pop'); setTurn((1 - turn) as 0 | 1) }
  }, [board, over, turn, seats, onDone])

  const bot = seat.bot
  useBotTurn(!over && bot !== null, useCallback(() => bot && place(botMove(board, turn, bot)), [bot, board, turn, place]))

  return (
    <PageLayout width="full" header={<GameHud title="❌⭕ Drei gewinnt" current={seat.user} multi onBack={onBack}
      status={win ? `🏆 ${seats[win.player].user.name} gewinnt!` : over ? '🤝 Unentschieden!' : undefined} />}>
      <TicBoard players={seats.map((s) => s.user)} board={board} turn={over ? null : turn} line={win?.line ?? null}
        canPlay={!over && bot === null} onPlace={place} />
    </PageLayout>
  )
}
