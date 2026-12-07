import { useEffect } from 'react'
import { stopSpeaking } from '../../core/speech'
import type { GameProps } from '../sdk/types'
import { BoardGame } from '../sdk/board/BoardGame'
import { OnlineBoardRoom } from '../sdk/board/OnlineBoardRoom'
import { HuntRound } from './components/HuntRound'
import { OnlineHunt } from './online/OnlineHunt'
import type { HuntServerView } from './online/types'

const TITLE = '🏴‍☠️ Schatzsuche'

/** Schatzsuche: gegen die Eule oder online zu zweit – jeder versteckt geheim am eigenen Gerät. */
export default function SchatzsucheGame(props: GameProps) {
  useEffect(() => stopSpeaking, [])
  return <BoardGame {...props} gameId="schatzsuche" title={TITLE} defaultOptions={null}
    setup={{ startLabel: 'Schätze verstecken! 💰' }} renderRound={(r) => <HuntRound {...r} />}
    online={{
      renderRoom: (code, nav) => (
        <OnlineBoardRoom<HuntServerView> gameId="schatzsuche" code={code} title={TITLE} me={props.me} accounts={props.accounts} {...nav}
          resultDelayMs={2800} moveSound={false} renderBoard={(args) => <OnlineHunt {...args} />}
          status={({ view, me, players }) => {
            if (view.phase !== 'hide' || view.finished) return undefined
            const mine = view.order.indexOf(me.id)
            return view.ready[mine] ? <>Warte auf <b>{players[1 - mine]?.name}</b> …</> : <>Versteck deine Schätze! 🤫</>
          }} />
      ),
    }} />
}
