import type { GameProps } from '../sdk/types'
import { BoardGame } from '../sdk/board/BoardGame'
import { TicRound } from './components/TicRound'

export default function DreiGewinntGame(props: GameProps) {
  return <BoardGame {...props} gameId="dreigewinnt" title="❌⭕ Drei gewinnt" defaultOptions={null}
    setup={{ startLabel: "Los geht's! ❌⭕" }} renderRound={(r) => <TicRound {...r} />} />
}
