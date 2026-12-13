import { useEffect } from 'react'
import { stopSpeaking } from '../../core/speech'
import { ChoiceGroup } from '../../components/molecules/ChoiceGroup'
import type { GameProps } from '../sdk/types'
import { BoardGame } from '../sdk/board/BoardGame'
import { OnlineBoardRoom } from '../sdk/board/OnlineBoardRoom'
import { KakaoRound } from './components/KakaoRound'
import { TITLE } from './components/owls'
import type { KakaoOptions } from './model/options'
import { OnlineKakao } from './online/OnlineKakao'
import type { KakaoServerView } from './online/OnlineKakao'

/** Kakao-Kessel: Zieh-oder-Stopp gegen 1–3 Eulen oder online mit 2–4 Spielern (jeder am eigenen Gerät). */
export default function KakaoKesselGame(props: GameProps) {
  useEffect(() => stopSpeaking, [])
  return (
    <BoardGame<KakaoOptions> {...props} gameId="kakao" title={TITLE} defaultOptions={{ owls: 1 }}
      setup={{ startLabel: 'Ab an den Kessel! 🫕', owls: ['kueken', 'leicht', 'schlau'] }}
      renderOptions={(o, set) => (
        <ChoiceGroup title="Wie viele Eulen spielen mit?" selected={String(o.owls)}
          onSelect={(v) => set({ owls: Number(v) as KakaoOptions['owls'] })}
          choices={[{ value: '1', label: 'Eine', icon: '🦉' }, { value: '2', label: 'Zwei', icon: '🦉🦉' }, { value: '3', label: 'Drei', icon: '🦉🦉🦉' }]} />
      )}
      describeOptions={(o) => (o.owls === 1 ? '' : `${o.owls} Eulen`)}
      renderRound={(r) => <KakaoRound {...r} />}
      online={{
        maxSeats: 4,
        renderRoom: (code, nav) => (
          <OnlineBoardRoom<KakaoServerView> gameId="kakao" code={code} title={TITLE} me={props.me} accounts={props.accounts} {...nav}
            maxSeats={4} resultDelayMs={2600} moveSound={false} renderBoard={(args) => <OnlineKakao {...args} />} />
        ),
      }} />
  )
}
