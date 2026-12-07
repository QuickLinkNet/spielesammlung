import { useCallback, useEffect, useRef, useState } from 'react'
import type { User } from '../../../core/types'
import { errorMessage } from '../../../core/api/client'
import { roomsApi } from '../../../core/api/rooms'
import { useAuth } from '../../../core/auth/context'
import { Button } from '../../../components/atoms/Button'
import { Spinner } from '../../../components/atoms/Spinner'
import { PageLayout } from '../../../components/templates/PageLayout'
import { levelForPairs } from '../model/decks'
import { MemoryBoard } from '../components/MemoryBoard'
import { MemoryHud } from '../components/MemoryHud'
import { MemoryResult } from '../components/MemoryResult'
import { memoryAwards } from '../model/stickers'
import { RoundStickers } from '../../../stickers/RoundStickers'
import { numericScores, useRoom } from './useRoom'
import type { MemoryRoom, MemoryServerView } from './useRoom'
import { WaitingRoom } from './WaitingRoom'
import styles from './Online.module.css'

interface Props {
  code: string
  me: User
  accounts: User[]
  /** Zurück in die Lobby (Spiel läuft weiter, dort "Weiterspielen") */
  onLeave: () => void
  onExit: () => void
}

export function OnlineRoom({ code, me, accounts, onLeave, onExit }: Props) {
  const { room, error, apply } = useRoom(code)
  const { reloadStats } = useAuth()
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  // Spielende: Der Server hat die Ergebnisse gespeichert → Sterne neu laden.
  const finished = room?.status === 'finished'
  useEffect(() => {
    if (finished) void reloadStats()
  }, [finished, reloadStats])

  const run = async (fn: () => Promise<MemoryRoom>) => {
    if (busy) return
    setBusy(true)
    setActionError(null)
    try {
      apply(await fn())
    } catch (e) {
      setActionError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }
  // Stabiler Klick-Handler: Karten zeichnen sich nur neu, wenn sich an ihnen etwas ändert.
  const runRef = useRef(run)
  useEffect(() => { runRef.current = run })
  const flip = useCallback((index: number) => void runRef.current(() => roomsApi.act<MemoryServerView>(code, { index })), [code])
  const leave = (then: () => void) => void roomsApi.leave(code).catch(() => undefined).finally(then)

  if (!room) {
    return <PageLayout center>{error ? <p className={styles.error}>{error}</p> : <Spinner label="Verbinde …" />}</PageLayout>
  }

  const players = room.playerIds.map((id) => accounts.find((a) => a.id === id)).filter((u): u is User => !!u)
  const isHost = room.hostId === me.id
  const hostName = accounts.find((a) => a.id === room.hostId)?.name ?? 'der Gastgeber'

  if (room.status === 'closed') {
    return (
      <PageLayout center>
        <span className={styles.closed} aria-hidden>🚪</span>
        <h1>Das Spiel wurde beendet</h1>
        <Button onClick={onLeave}>Zurück</Button>
      </PageLayout>
    )
  }

  if (room.status === 'waiting' || !room.game) {
    return (
      <WaitingRoom room={room} players={players} isHost={isHost} hostName={hostName} busy={busy}
        error={actionError ?? error} onStart={() => void run(() => roomsApi.start<MemoryServerView>(code))}
        onBack={onLeave} onLeave={() => leave(onLeave)} />
    )
  }

  const g = room.game
  const scores = numericScores(g.scores)
  const myTurn = g.turnUserId === me.id && g.open.length < 2 && !g.finished && !busy

  return (
    <PageLayout width="full" header={
      <MemoryHud players={players} scores={scores} turnUserId={g.turnUserId} moves={g.moves} onBack={onLeave} meId={me.id} />
    }>
      <MemoryBoard view={g} level={levelForPairs(room.pairs)} players={players} active={myTurn}
        onFlip={flip} />
      {(actionError || error) && <p className={styles.error} role="alert">{actionError ?? error}</p>}
      {finished && (
        <MemoryResult players={players} scores={scores} moves={g.moves}
          // Jedes Gerät gibt nur seinem eigenen Kind Sticker – so gibt es keine doppelten.
          extra={<RoundStickers gameId="memory" awards={memoryAwards(players, scores, g.moves, room.pairs, me.id)}
            users={players.filter((p) => p.id === me.id)} />}>
          {isHost ? (
            <Button size="lg" color="var(--color-success)" disabled={busy}
              onClick={() => void run(() => roomsApi.start<MemoryServerView>(code))}>Nochmal 🔁</Button>
          ) : (
            <p className={styles.hint}>Wenn {hostName} nochmal startet, geht es hier weiter.</p>
          )}
          <Button variant="soft" onClick={() => leave(onLeave)}>Spiel verlassen</Button>
          <Button variant="soft" onClick={() => leave(onExit)}>🏠 Andere Spiele</Button>
        </MemoryResult>
      )}
    </PageLayout>
  )
}
