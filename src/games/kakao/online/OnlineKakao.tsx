import { useCallback } from 'react'
import type { BoardRenderArgs, TurnView } from '../../sdk/board/OnlineBoardRoom'
import type { Card, Ingredient } from '../config/deck'
import type { KakaoEvent } from '../model/rules'
import { KakaoTable } from '../components/KakaoTable'
import { useKakaoFx, useSettling } from '../components/useKakaoFx'

/** Sicht eines Geräts (api/src/Games/KakaoEngine.php) – der Stapel bleibt verdeckt. */
export interface KakaoServerView extends TurnView {
  kettles: Ingredient[][]
  bowl: Card[]
  stackCount: number
  discardCount: number
  last: KakaoEvent | null
}

/** Kakao-Kessel online: der Server mischt und zieht, jedes Gerät zeigt die Züge der anderen mit. */
export function OnlineKakao({ view, me, players, turn, canPlay, act }: BoardRenderArgs<KakaoServerView>) {
  const meSeat = view.order.indexOf(me.id)
  const settling = useSettling(view.moves, view.last)
  const label = useCallback((i: number) => (i === meSeat ? 'Du' : players[i]?.name ?? '…'), [meSeat, players])
  useKakaoFx(view.last, view.moves, label)

  return (
    <KakaoTable view={{ ...view, turn: view.finished ? null : turn }} players={players} meSeat={meSeat < 0 ? null : meSeat}
      canAct={!view.finished && turn === meSeat} busy={!canPlay || settling}
      onDraw={() => act({ type: 'draw' })} onBank={() => act({ type: 'bank' })} />
  )
}
