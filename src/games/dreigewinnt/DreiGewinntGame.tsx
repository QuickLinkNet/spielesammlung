import type { GameProps } from '../sdk/types'
import { BoardGame } from '../sdk/board/BoardGame'
import { OnlineBoardRoom } from '../sdk/board/OnlineBoardRoom'
import { TicBoard } from './components/TicBoard'
import { TicRound } from './components/TicRound'

const TITLE = '❌⭕ Drei gewinnt'

/** Drei gewinnt: gegen die Eule oder online zu zweit (jeder am eigenen Gerät). */
export default function DreiGewinntGame(props: GameProps) {
  return <BoardGame {...props} gameId="dreigewinnt" title={TITLE} defaultOptions={null}
    setup={{ startLabel: "Los geht's! ❌⭕" }} renderRound={(r) => <TicRound {...r} />}
    online={{
      renderRoom: (code, nav) => (
        <OnlineBoardRoom gameId="dreigewinnt" code={code} title={TITLE} me={props.me} accounts={props.accounts} {...nav}
          renderBoard={({ view, players, turn, canPlay, act }) => (
            <TicBoard players={players} board={view.board} turn={turn} line={view.line} canPlay={canPlay}
              onPlace={(index) => act({ type: 'place', index })} />
          )} />
      ),
    }} />
}
