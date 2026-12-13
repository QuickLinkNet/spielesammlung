import { useCallback, useEffect, useMemo, useState } from 'react'
import { GameHud } from '../../../components/organisms/GameHud'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { BoardRoundProps } from '../../sdk/board/BoardGame'
import { useBotTurn } from '../../sdk/board/useBotTurn'
import { wantsMore } from '../model/bot'
import { bank, draw, newGame } from '../model/rules'
import type { KakaoOptions } from '../model/options'
import { KakaoTable } from './KakaoTable'
import { TITLE, expandOwls } from './owls'
import { useKakaoFx, useSettling } from './useKakaoFx'

/** Partie am eigenen Gerät gegen 1–3 Eulen. */
export function KakaoRound({ seats: baseSeats, options, round, onDone, onBack }: BoardRoundProps<KakaoOptions>) {
  const seats = useMemo(() => expandOwls(baseSeats, options.owls), [baseSeats, options.owls])
  const [s, setS] = useState(() => newGame(seats.length, Math.random, round % seats.length))
  const settling = useSettling(s.moves, s.last)
  const meSeat = seats.findIndex((x) => !x.bot)
  const seat = seats[s.turn]
  const over = s.winner !== null
  const label = useCallback((i: number) => (i === meSeat ? 'Du' : seats[i]?.user.name ?? ''), [meSeat, seats])
  useKakaoFx(s.last, s.moves, label)

  const act = useCallback((type: 'draw' | 'bank') => setS((cur) => (type === 'draw' ? draw(cur, Math.random) : bank(cur))), [])

  useEffect(() => {
    if (s.winner === null) return
    const w = seats[s.winner]
    // Gewinnt eine von mehreren Eulen, zählt das als "die Eule" (BoardGame kennt nur die erste).
    onDone([w.bot ? baseSeats.find((b) => b.bot)!.user.id : w.user.id], `${s.winner === meSeat ? 'Du hast' : `${w.user.name} hat`} den Zauber-Kakao zuerst gebraut 🫕`)
  }, [s.winner]) // eslint-disable-line react-hooks/exhaustive-deps

  const bot = seat.bot
  useBotTurn(!over && !settling && bot !== null,
    useCallback(() => bot && act(s.bowl.length === 0 || wantsMore(s, bot, Math.random) ? 'draw' : 'bank'), [bot, act, s]), 900)

  const header = <GameHud title={TITLE} current={seat.user} multi onBack={onBack}
    status={over ? `🏆 ${label(s.winner!)} ${s.winner === meSeat ? 'gewinnst' : 'gewinnt'}!` : s.turn === meSeat ? 'Du bist dran! 👆' : undefined} />

  return (
    <PageLayout width="full" header={header}>
      <KakaoTable view={{ ...s, stackCount: s.stack.length, turn: over ? null : s.turn }} players={seats.map((x) => x.user)} meSeat={meSeat}
        canAct={!over && s.turn === meSeat} busy={settling} onDraw={() => act('draw')} onBank={() => act('bank')} />
    </PageLayout>
  )
}
