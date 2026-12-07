import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { User } from '../../../core/types'
import { roomsApi } from '../../../core/api/rooms'
import { useAuth } from '../../../core/auth/context'
import { Avatar } from '../../../components/atoms/Avatar'
import { Button } from '../../../components/atoms/Button'
import { Spinner } from '../../../components/atoms/Spinner'
import { GameResult } from '../../../components/organisms/GameResult'
import { PageLayout } from '../../../components/templates/PageLayout'
import { useRoomState } from '../../sdk/online/useRoomState'
import { WaitingRoom } from '../../sdk/online/WaitingRoom'
import { IslandPlay } from '../components/IslandPlay'
import type { Burst } from '../components/IslandView'
import type { ToolId } from '../model/catalog'
import { placeAt, sanitize } from '../model/island'
import type { Tile } from '../model/island'
import { residents } from '../model/residents'
import styles from '../components/Overlay.module.css'

export interface IslandServerView {
  tiles: Tile[]
  last: { index: number; by: number; n: number } | null
  builds: Record<string, number>
  finished: boolean
}

interface Props {
  code: string
  me: User
  accounts: User[]
  onLeave: () => void
  onExit: () => void
}

/** Zusammen bauen: jeder am eigenen Gerät, alle sehen dieselbe Insel. */
export function OnlineIsland({ code, me, accounts, onLeave, onExit }: Props) {
  const { room, error, apply } = useRoomState<IslandServerView>(code)
  const { reloadStats } = useAuth()
  const [busy, setBusy] = useState(false)
  // Eigene Bau-Schritte sofort zeigen, bis der Server sie bestätigt hat.
  const [pending, setPending] = useState<{ id: number; index: number; tool: ToolId }[]>([])
  const nextId = useRef(0)

  const finished = room?.status === 'finished'
  useEffect(() => { if (finished) void reloadStats() }, [finished, reloadStats])

  const serverTiles = useMemo(() => sanitize(room?.game?.tiles), [room?.game?.tiles])
  const tiles = useMemo(() => pending.reduce((t, p) => placeAt(t, p.index, p.tool), serverTiles), [serverTiles, pending])

  const place = useCallback((index: number, tool: ToolId) => {
    const id = ++nextId.current
    setPending((list) => [...list, { id, index, tool }])
    roomsApi.act<IslandServerView>(code, { type: 'place', index, tool })
      .then(apply)
      .catch(() => undefined)
      .finally(() => setPending((list) => list.filter((p) => p.id !== id)))
  }, [code, apply])

  const run = async (fn: () => Promise<Parameters<typeof apply>[0]>) => {
    if (busy) return
    setBusy(true)
    try { apply(await fn()) } catch { /* Fehler zeigt der nächste Takt */ } finally { setBusy(false) }
  }
  const leave = (then: () => void) => void roomsApi.leave(code).catch(() => undefined).finally(then)

  const last = room?.game?.last
  const players = (room?.playerIds ?? []).map((id) => accounts.find((a) => a.id === id)).filter((u): u is User => !!u)
  // Funken bei dem, was die anderen bauen – in deren Farbe.
  const remoteBurst: Burst | null = last && last.by !== me.id
    ? { index: last.index, color: players.find((p) => p.id === last.by)?.color ?? '#ffffff', n: last.n }
    : null

  if (!room) return <PageLayout center>{error ? <p role="alert">{error}</p> : <Spinner label="Verbinde …" />}</PageLayout>

  const isHost = room.hostId === me.id
  const hostName = accounts.find((a) => a.id === room.hostId)?.name ?? 'der Gastgeber'

  if (room.status === 'closed') {
    return (
      <PageLayout center>
        <h1>Das Spiel wurde beendet 🚪</h1>
        <Button onClick={onLeave}>Zurück</Button>
      </PageLayout>
    )
  }
  if (room.status === 'waiting' || !room.game) {
    return (
      <WaitingRoom heading="🏝️ Zusammen eine Insel bauen" players={players} maxSeats={4} isHost={isHost} hostName={hostName}
        busy={busy} error={error} onStart={() => void run(() => roomsApi.start<IslandServerView>(code))}
        onBack={onLeave} onLeave={() => leave(onLeave)} />
    )
  }

  const extra = (
    <>
      <span className={styles.players}>{players.map((p) => <Avatar key={p.id} user={p} size={40} />)}</span>
      {!finished && (
        <button type="button" className={`${styles.chip} ${styles.doneBtn}`} disabled={busy}
          onClick={() => void run(() => roomsApi.act<IslandServerView>(code, { type: 'done' }))}>Fertig 🏁</button>
      )}
    </>
  )

  return (
    <>
      <IslandPlay tiles={tiles} me={me} islandKey={`room-${code}-${players.map((p) => p.id).join('-')}`}
        title="🏝️ Unsere Insel" onPlace={place} onBack={onLeave} remoteBurst={remoteBurst} extra={extra} />
      {finished && (
        <GameResult winners={players} title="Eure Insel ist fertig!"
          detail={`${residents(tiles).length} Tiere wohnen bei euch – toll zusammen gebaut!`}>
          {isHost ? (
            <Button size="lg" color="var(--color-success)" disabled={busy}
              onClick={() => void run(() => roomsApi.start<IslandServerView>(code))}>Neue Insel 🔁</Button>
          ) : (
            <p>Wenn {hostName} eine neue Insel startet, geht es hier weiter.</p>
          )}
          <Button variant="soft" onClick={() => leave(onLeave)}>Spiel verlassen</Button>
          <Button variant="soft" onClick={() => leave(onExit)}>🏠 Andere Spiele</Button>
        </GameResult>
      )}
    </>
  )
}
