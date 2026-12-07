import type { GameProps } from '../sdk/types'
import { BoardGame } from '../sdk/board/BoardGame'
import { OnlineBoardRoom } from '../sdk/board/OnlineBoardRoom'
import { ConnectBoard } from './components/ConnectBoard'
import { ConnectRound } from './components/ConnectRound'

const TITLE = '🔴🟡 Vier in einer Reihe'

/** Vier in einer Reihe: gegen die Eule oder online zu zweit (jeder am eigenen Gerät). */
export default function VierInEinerReiheGame(props: GameProps) {
  return <BoardGame {...props} gameId="vierreihe" title={TITLE} defaultOptions={null}
    setup={{ startLabel: "Los geht's! 🔴" }} renderRound={(r) => <ConnectRound {...r} />}
    online={{
      renderRoom: (code, nav) => (
        <OnlineBoardRoom gameId="vierreihe" code={code} title={TITLE} me={props.me} accounts={props.accounts} {...nav}
          renderBoard={({ view, players, turn, canPlay, act }) => (
            <ConnectBoard players={players} grid={view.board} turn={turn} line={view.line} last={view.last}
              canPlay={canPlay} onDrop={(col) => act({ type: 'place', col })} />
          )} />
      ),
    }} />
}
