import type { GameProps } from '../sdk/types'
import { BoardGame } from '../sdk/board/BoardGame'
import { ConnectRound } from './components/ConnectRound'

export default function VierInEinerReiheGame(props: GameProps) {
  return <BoardGame {...props} gameId="vierreihe" title="🔴🟡 Vier in einer Reihe" defaultOptions={null}
    setup={{ startLabel: "Los geht's! 🔴" }} renderRound={(r) => <ConnectRound {...r} />} />
}
