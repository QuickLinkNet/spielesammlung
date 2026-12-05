import { useEffect, useState } from 'react'
import type { User } from '../../../core/types'
import { ApiError } from '../../../core/api'
import { useAuth } from '../../../core/AuthContext'
import { Avatar } from '../../../components/atoms/Avatar'
import { BigButton } from '../../../components/atoms/BigButton'
import { TopBar } from '../../../components/organisms/TopBar'
import { MemoryBoard } from '../MemoryBoard'
import { MemoryHud, MemoryResult } from '../MemoryHud'
import { LEVELS } from '../decks'
import { roomApi, useRoomPolling } from './roomApi'

interface Props {
  code: string
  me: User
  accounts: User[]
  onLeave: () => void
  onExit: () => void
}

export function OnlineRoom({ code, me, accounts, onLeave, onExit }: Props) {
  const { room, error, apply } = useRoomPolling(code)
  const { reloadStats } = useAuth()
  const [actionError, setActionError] = useState<string | null>(null)

  // Spielende: Server hat die Ergebnisse gespeichert → Sterne neu laden.
  const finished = room?.status === 'finished'
  useEffect(() => { if (finished) void reloadStats() }, [finished, reloadStats])

  const act = async (fn: () => Promise<unknown>) => {
    try {
      setActionError(null)
      const r = await fn()
      if (r && typeof r === 'object' && 'code' in r) apply(r as never)
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Das hat nicht geklappt.')
    }
  }
  const leave = () => void roomApi.leave(code).finally(onLeave)

  if (!room) return <main className="page memory"><p className="page-title">{error ?? 'Verbinde …'}</p></main>

  const players = room.playerIds.map((id) => accounts.find((a) => a.id === id)).filter((u): u is User => !!u)
  const isHost = room.hostId === me.id
  const host = accounts.find((a) => a.id === room.hostId)

  if (room.status === 'closed') {
    return (
      <main className="page memory status">
        <span className="home__logo">🚪</span>
        <h1 className="page-title">Das Spiel wurde beendet</h1>
        <BigButton onClick={onLeave}>Zurück</BigButton>
      </main>
    )
  }

  if (room.status === 'waiting' || !room.game) {
    return (
      <main className="page memory">
        <TopBar title="Warteraum" right={<button className="topbar__back" onClick={leave} aria-label="Verlassen">✕</button>} />
        <div className="lobby pop-in">
          <h2>{room.deckLabel} · {room.pairs * 2} Karten</h2>
          <div className="lobby__waiting">
            {players.map((p) => (
              <div key={p.id} className="lobby__seat pop-in" style={{ ['--pc' as string]: p.color }}>
                <Avatar player={p} size={88} />
                <b>{p.name}</b>
              </div>
            ))}
            {players.length < 4 && <div className="lobby__seat lobby__seat--empty">❔</div>}
          </div>
          {isHost ? (
            <BigButton size="lg" color="#3bd6a6" disabled={players.length < 2} onClick={() => act(() => roomApi.start(code))}>
              {players.length < 2 ? 'Warte auf Mitspieler …' : "Los geht's! ▶"}
            </BigButton>
          ) : (
            <p className="muted lobby__hint">Warte, bis {host?.name ?? 'der Gastgeber'} startet …</p>
          )}
          {(actionError || error) && <p className="lobby__error">{actionError ?? error}</p>}
        </div>
      </main>
    )
  }

  const g = room.game
  const level = LEVELS.find((l) => l.pairs === room.pairs) ?? LEVELS[2]
  const scores = Object.fromEntries(Object.entries(g.scores).map(([k, v]) => [Number(k), v]))
  const myTurn = g.turnUserId === me.id && g.open.length < 2 && !g.finished

  return (
    <main className="page memory memory--play">
      <MemoryHud players={players} scores={scores} turnUserId={g.turnUserId} moves={g.moves} onBack={leave} meId={me.id} />
      <MemoryBoard cards={g.cards} open={g.open} colsPortrait={level.colsPortrait} colsLandscape={level.colsLandscape}
        players={players} active={myTurn} onFlip={(i) => void act(() => roomApi.flip(code, i))} />
      {error && <p className="lobby__error">{error}</p>}
      {finished && (
        <MemoryResult players={players} scores={scores} moves={g.moves}>
          {isHost ? (
            <BigButton size="lg" color="#3bd6a6" onClick={() => act(() => roomApi.start(code))}>Nochmal 🔁</BigButton>
          ) : (
            <p className="muted">Wenn {host?.name} nochmal startet, geht es hier weiter.</p>
          )}
          <BigButton variant="soft" onClick={leave}>Spiel verlassen</BigButton>
          <BigButton variant="soft" onClick={() => void roomApi.leave(code).finally(onExit)}>Andere Spiele</BigButton>
        </MemoryResult>
      )}
    </main>
  )
}
