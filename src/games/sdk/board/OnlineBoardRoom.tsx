import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { playSound } from '../../../core/sound'
import type { User } from '../../../core/types'
import { errorMessage } from '../../../core/api/client'
import { roomsApi } from '../../../core/api/rooms'
import type { Room } from '../../../core/api/rooms'
import { useAuth } from '../../../core/auth/context'
import { Button } from '../../../components/atoms/Button'
import { Spinner } from '../../../components/atoms/Spinner'
import { GameHud } from '../../../components/organisms/GameHud'
import { GameResult } from '../../../components/organisms/GameResult'
import { PageLayout } from '../../../components/templates/PageLayout'
import { RoundStickers } from '../../../stickers/RoundStickers'
import { useRoomState } from '../online/useRoomState'
import { WaitingRoom } from '../online/WaitingRoom'
import { withDistinctColors } from './seats'

/** Was der Server für jedes Brettspiel zu zweit liefert (api/src/Games/TwoPlayerBoard.php). */
export interface BoardServerView {
  order: number[]
  board: (number | null)[]
  turnId: number | null
  moves: number
  last: number | null
  winnerId: number | null
  line: number[] | null
  finished: boolean
}

export interface BoardRenderArgs {
  view: BoardServerView
  /** Spieler nach Index (Feldwert 0/1), mit gut unterscheidbaren Farben */
  players: User[]
  turn: number | null
  canPlay: boolean
  act: (action: Record<string, unknown>) => void
}

interface Props {
  gameId: string
  code: string
  title: string
  me: User
  accounts: User[]
  renderBoard: (args: BoardRenderArgs) => ReactNode
  onLeave: () => void
  onExit: () => void
}

/** Brettspiel online zu zweit – jeder am eigenen Gerät. Der Server prüft jeden Zug. */
export function OnlineBoardRoom({ gameId, code, title, me, accounts, renderBoard, onLeave, onExit }: Props) {
  const { room, error, apply } = useRoomState<BoardServerView>(code)
  const { reloadStats } = useAuth()
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const g = room?.game ?? null
  const finished = room?.status === 'finished'

  const run = useCallback(async (fn: () => Promise<Room<BoardServerView>>) => {
    setBusy(true)
    setActionError(null)
    try { apply(await fn()) } catch (e) { setActionError(errorMessage(e)) } finally { setBusy(false) }
  }, [apply])

  // Ton bei jedem Zug (auch dem des anderen Geräts), Jubel am Ende.
  const moves = useRef(0)
  useEffect(() => {
    if (!g) return
    if (g.moves > moves.current) playSound(g.finished ? (g.winnerId === me.id ? 'win' : 'right') : 'pop')
    moves.current = g.moves
  }, [g, me.id])

  // Kurz das Brett mit der Gewinnreihe zeigen, dann der Siegerbildschirm.
  useEffect(() => {
    if (!finished) return
    void reloadStats()
    const t = window.setTimeout(() => setShowResult(true), 1800)
    return () => { window.clearTimeout(t); setShowResult(false) }
  }, [finished, reloadStats])

  const players = useMemo(() => {
    const users = (g?.order ?? room?.playerIds ?? []).map((id) => accounts.find((a) => a.id === id)).filter((u): u is User => !!u)
    return withDistinctColors(users.map((user) => ({ user, bot: null }))).map((s) => s.user)
  }, [g?.order, room?.playerIds, accounts])
  const leave = (then: () => void) => void roomsApi.leave(code).catch(() => undefined).finally(then)

  if (!room) return <PageLayout center>{error ? <p role="alert">{error}</p> : <Spinner label="Verbinde …" />}</PageLayout>
  const isHost = room.hostId === me.id
  const hostName = accounts.find((a) => a.id === room.hostId)?.name ?? 'der Gastgeber'
  if (room.status === 'closed') {
    return <PageLayout center><h1>Das Spiel wurde beendet 🚪</h1><Button onClick={onLeave}>Zurück</Button></PageLayout>
  }
  if (room.status === 'waiting' || !g) {
    return (
      <WaitingRoom heading={`${title} · zu zweit`} players={players} maxSeats={2} isHost={isHost} hostName={hostName}
        busy={busy} error={actionError ?? error} onStart={() => void run(() => roomsApi.start<BoardServerView>(code))}
        onBack={onLeave} onLeave={() => leave(onLeave)} />
    )
  }

  const turn = g.turnId === null ? null : g.order.indexOf(g.turnId)
  const current = players[turn ?? 0] ?? me
  const winner = players.find((p) => p.id === g.winnerId) ?? null
  const myTurn = g.turnId === me.id
  const status = g.finished ? (winner ? `🏆 ${winner.id === me.id ? 'Du gewinnst' : `${winner.name} gewinnt`}!` : '🤝 Unentschieden!')
    : myTurn ? <>Du bist dran! 👆</> : <><b style={{ color: current.color }}>{current.name}</b> ist dran …</>

  return (
    <PageLayout width="full" header={<GameHud title={title} current={current} multi status={status} onBack={onLeave} />}>
      {renderBoard({ view: g, players, turn, canPlay: myTurn && !busy, act: (action) => void run(() => roomsApi.act<BoardServerView>(code, action)) })}
      {actionError && <p role="alert">{actionError}</p>}
      {finished && showResult && (
        <GameResult winners={winner ? [winner] : players}
          title={winner ? `${winner.name} gewinnt!` : 'Unentschieden – stark gespielt!'}
          detail={winner && winner.id !== me.id ? 'Nochmal? Diesmal schaffst du es! 💪' : 'Super gemacht!'}
          extra={<RoundStickers gameId={gameId} users={[me]} awards={[{ userId: me.id, perfect: winner?.id === me.id, levelUp: false }]} />}>
          {isHost ? (
            <Button size="lg" color="var(--color-success)" disabled={busy} onClick={() => void run(() => roomsApi.start<BoardServerView>(code))}>
              Nochmal 🔁
            </Button>
          ) : <p>Wenn {hostName} nochmal startet, geht es hier weiter.</p>}
          <Button variant="soft" onClick={() => leave(onLeave)}>Spiel verlassen</Button>
          <Button variant="soft" onClick={() => leave(onExit)}>🏠 Andere Spiele</Button>
        </GameResult>
      )}
    </PageLayout>
  )
}
