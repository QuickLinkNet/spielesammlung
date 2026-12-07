import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { playSound } from '../../../core/sound'
import type { User } from '../../../core/types'
import { Button } from '../../../components/atoms/Button'
import { Spinner } from '../../../components/atoms/Spinner'
import { GameHud } from '../../../components/organisms/GameHud'
import { GameResult } from '../../../components/organisms/GameResult'
import { PageLayout } from '../../../components/templates/PageLayout'
import { RoundStickers } from '../../../stickers/RoundStickers'
import { useOnlineRoom } from '../online/useOnlineRoom'
import type { TurnView } from '../online/useOnlineRoom'
import { WaitingRoom } from '../online/WaitingRoom'

export type { TurnView }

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
  const r = useOnlineRoom<V>(code, me, accounts, resultDelayMs)
  const { room, players } = r
  const g = room?.game ?? null

  // Ton bei jedem Zug (auch dem des anderen Geräts), Jubel am Ende.
  const moves = useRef(0)
  useEffect(() => {
    if (!g) return
    if (moveSound && g.moves > moves.current) playSound(g.finished ? (g.winnerId === me.id ? 'win' : 'right') : 'pop')
    moves.current = g.moves
  }, [g, me.id, moveSound])

  if (!room) return <PageLayout center>{r.error ? <p role="alert">{r.error}</p> : <Spinner label="Verbinde …" />}</PageLayout>
  if (room.status === 'closed') {
    return <PageLayout center><h1>Das Spiel wurde beendet 🚪</h1><Button onClick={onLeave}>Zurück</Button></PageLayout>
  }
  if (room.status === 'waiting' || !g) {
    return (
      <WaitingRoom heading={`${title} · ${maxSeats === 2 ? 'zu zweit' : `2–${maxSeats} Spieler`}`} players={players} maxSeats={maxSeats}
        isHost={r.isHost} hostName={r.hostName} busy={r.busy} error={r.actionError ?? r.error} onStart={r.start}
        onBack={onLeave} onLeave={() => r.leave(onLeave)} />
    )
  }

  const turn = g.turnId === null ? null : g.order.indexOf(g.turnId)
  const current = players[turn ?? 0] ?? me
  const winner = players.find((p) => p.id === g.winnerId) ?? null
  const myTurn = g.turnId === me.id
  const args: BoardRenderArgs<V> = { view: g, me, players, turn, busy: r.busy, canPlay: myTurn && !r.busy, act: r.act }
  const status = customStatus?.(args) ?? (g.finished ? (winner ? `🏆 ${winner.id === me.id ? 'Du gewinnst' : `${winner.name} gewinnt`}!` : '🤝 Unentschieden!')
    : myTurn ? <>Du bist dran! 👆</> : <><b style={{ color: current.color }}>{current.name}</b> ist dran …</>)

  return (
    <PageLayout width="full" header={<GameHud title={title} current={current} multi status={status} onBack={onLeave} />}>
      {renderBoard(args)}
      {r.actionError && <p role="alert">{r.actionError}</p>}
      {room.status === 'finished' && r.showResult && (
        <GameResult winners={winner ? [winner] : players}
          title={winner ? `${winner.name} gewinnt!` : 'Unentschieden – stark gespielt!'}
          detail={winner && winner.id !== me.id ? 'Nochmal? Diesmal schaffst du es! 💪' : 'Super gemacht!'}
          extra={<RoundStickers gameId={gameId} users={[me]} awards={[{ userId: me.id, perfect: winner?.id === me.id, levelUp: false }]} />}>
          {r.isHost ? (
            <Button size="lg" color="var(--color-success)" disabled={r.busy} onClick={r.start}>Nochmal 🔁</Button>
          ) : <p>Wenn {r.hostName} nochmal startet, geht es hier weiter.</p>}
          <Button variant="soft" onClick={() => r.leave(onLeave)}>Spiel verlassen</Button>
          <Button variant="soft" onClick={() => r.leave(onExit)}>🏠 Andere Spiele</Button>
        </GameResult>
      )}
    </PageLayout>
  )
}
