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

/** Was jedes rundenbasierte Online-Spiel mindestens liefert. */
export interface TurnView {
  order: number[]
  turnId: number | null
  /** Zählt jeden Zug – daran erkennen die Geräte Neues (Ton, Animation) */
  moves: number
  winnerId: number | null
  finished: boolean
}

/** Brettspiele zu zweit (api/src/Games/TwoPlayerBoard.php). */
export interface BoardServerView extends TurnView {
  board: (number | null)[]
  last: number | null
  line: number[] | null
}

export interface BoardRenderArgs<V extends TurnView = BoardServerView> {
  view: V
  me: User
  /** Spieler nach Sitz-Index, mit gut unterscheidbaren Farben */
  players: User[]
  turn: number | null
  canPlay: boolean
  /** Ein eigener Zug ist unterwegs zum Server */
  busy: boolean
  act: (action: Record<string, unknown>) => void
}

interface Props<V extends TurnView> {
  gameId: string
  code: string
  title: string
  me: User
  accounts: User[]
  renderBoard: (args: BoardRenderArgs<V>) => ReactNode
  /** Eigene Statuszeile (z. B. "Alle verstecken ihre Schätze"); undefined = "X ist dran" */
  status?: (args: BoardRenderArgs<V>) => ReactNode | undefined
  /** Plätze im Raum (Standard 2) */
  maxSeats?: number
  /** Wie lange das Brett nach dem letzten Zug stehen bleibt (Animationen ausspielen) */
  resultDelayMs?: number
  /** false = das Spiel macht seine Töne selbst */
  moveSound?: boolean
  onLeave: () => void
  onExit: () => void
}

/** Rundenbasiertes Spiel online – jeder am eigenen Gerät. Der Server prüft jeden Zug. */
export function OnlineBoardRoom<V extends TurnView = BoardServerView>({
  gameId, code, title, me, accounts, renderBoard, status: customStatus, maxSeats = 2, resultDelayMs = 1800, moveSound = true, onLeave, onExit,
}: Props<V>) {
  const { room, error, apply } = useRoomState<V>(code)
  const { reloadStats } = useAuth()
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const g = room?.game ?? null
  const finished = room?.status === 'finished'

  const run = useCallback(async (fn: () => Promise<Room<V>>) => {
    setBusy(true)
    setActionError(null)
    try { apply(await fn()) } catch (e) { setActionError(errorMessage(e)) } finally { setBusy(false) }
  }, [apply])

  // Ton bei jedem Zug (auch dem des anderen Geräts), Jubel am Ende.
  const moves = useRef(0)
  useEffect(() => {
    if (!g) return
    if (moveSound && g.moves > moves.current) playSound(g.finished ? (g.winnerId === me.id ? 'win' : 'right') : 'pop')
    moves.current = g.moves
  }, [g, me.id, moveSound])

  // Kurz das Brett mit der Gewinnreihe zeigen, dann der Siegerbildschirm.
  useEffect(() => {
    if (!finished) return
    void reloadStats()
    const t = window.setTimeout(() => setShowResult(true), resultDelayMs)
    return () => { window.clearTimeout(t); setShowResult(false) }
  }, [finished, reloadStats, resultDelayMs])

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
      <WaitingRoom heading={`${title} · ${maxSeats === 2 ? 'zu zweit' : `2–${maxSeats} Spieler`}`} players={players} maxSeats={maxSeats}
        isHost={isHost} hostName={hostName} busy={busy} error={actionError ?? error} onStart={() => void run(() => roomsApi.start<V>(code))}
        onBack={onLeave} onLeave={() => leave(onLeave)} />
    )
  }

  const turn = g.turnId === null ? null : g.order.indexOf(g.turnId)
  const current = players[turn ?? 0] ?? me
  const winner = players.find((p) => p.id === g.winnerId) ?? null
  const myTurn = g.turnId === me.id
  const args: BoardRenderArgs<V> = {
    view: g, me, players, turn, busy, canPlay: myTurn && !busy, act: (action) => void run(() => roomsApi.act<V>(code, action)),
  }
  const status = customStatus?.(args) ?? (g.finished ? (winner ? `🏆 ${winner.id === me.id ? 'Du gewinnst' : `${winner.name} gewinnt`}!` : '🤝 Unentschieden!')
    : myTurn ? <>Du bist dran! 👆</> : <><b style={{ color: current.color }}>{current.name}</b> ist dran …</>)

  return (
    <PageLayout width="full" header={<GameHud title={title} current={current} multi status={status} onBack={onLeave} />}>
      {renderBoard(args)}
      {actionError && <p role="alert">{actionError}</p>}
      {finished && showResult && (
        <GameResult winners={winner ? [winner] : players}
          title={winner ? `${winner.name} gewinnt!` : 'Unentschieden – stark gespielt!'}
          detail={winner && winner.id !== me.id ? 'Nochmal? Diesmal schaffst du es! 💪' : 'Super gemacht!'}
          extra={<RoundStickers gameId={gameId} users={[me]} awards={[{ userId: me.id, perfect: winner?.id === me.id, levelUp: false }]} />}>
          {isHost ? (
            <Button size="lg" color="var(--color-success)" disabled={busy} onClick={() => void run(() => roomsApi.start<V>(code))}>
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
