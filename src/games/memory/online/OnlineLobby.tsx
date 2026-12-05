import { useEffect, useState } from 'react'
import type { User } from '../../../core/types'
import { ApiError } from '../../../core/api'
import { Avatar } from '../../../components/atoms/Avatar'
import { BigButton } from '../../../components/atoms/BigButton'
import { TopBar } from '../../../components/organisms/TopBar'
import type { MemoryConfig } from '../MemorySetup'
import { roomApi } from './roomApi'
import type { Room } from './roomApi'

interface Props {
  me: User
  accounts: User[]
  config: MemoryConfig
  onEnter: (code: string) => void
  onBack: () => void
}

export function OnlineLobby({ me, accounts, config, onEnter, onBack }: Props) {
  const [rooms, setRooms] = useState<Room[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const byId = (id: number) => accounts.find((a) => a.id === id)

  useEffect(() => {
    let alive = true
    let timer: number
    const tick = async () => {
      try {
        const list = await roomApi.list()
        if (alive) setRooms(list)
      } catch {
        if (alive) setError('Keine Verbindung zum Server.')
      }
      if (alive) timer = window.setTimeout(tick, 2000)
    }
    void tick()
    return () => { alive = false; window.clearTimeout(timer) }
  }, [])

  const act = async (fn: () => Promise<Room>) => {
    try {
      onEnter((await fn()).code)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Das hat nicht geklappt.')
    }
  }

  return (
    <main className="page memory">
      <TopBar title="📱📱 Online-Memory" right={<button className="topbar__back" onClick={onBack} aria-label="Zurück">✕</button>} />
      <div className="lobby pop-in">
        <BigButton size="lg" color="#3bd6a6"
          onClick={() => act(() => roomApi.create(config.deck.faces, config.level.pairs, config.deck.label))}>
          ＋ Neues Spiel öffnen
        </BigButton>
        <p className="muted">{config.deck.icon} {config.deck.label} · {config.level.pairs * 2} Karten – die anderen tippen dann auf „Mitspielen“.</p>
        {error && <p className="lobby__error">{error}</p>}

        <h2>Offene Spiele</h2>
        {rooms === null ? <p className="muted">Suche …</p> : rooms.length === 0 ? (
          <p className="muted">Gerade wartet niemand. Öffne einfach ein neues Spiel!</p>
        ) : (
          <div className="lobby__rooms">
            {rooms.map((r) => {
              const host = byId(r.hostId)
              const mine = r.playerIds.includes(me.id)
              return (
                <div key={r.code} className="lobby__room pop-in">
                  <div className="lobby__avatars">
                    {r.playerIds.map((id) => { const u = byId(id); return u && <Avatar key={id} player={u} size={52} /> })}
                  </div>
                  <div className="lobby__info">
                    <b>{host?.name ?? '?'}s Spiel</b>
                    <span className="muted">{r.deckLabel} · {r.pairs * 2} Karten · {r.playerIds.length}/4</span>
                  </div>
                  <BigButton color={mine ? '#5b3cc4' : '#ff7a45'} onClick={() => act(() => roomApi.join(r.code))}
                    disabled={!mine && (r.status !== 'waiting' || r.playerIds.length >= 4)}>
                    {mine ? 'Zurück ins Spiel' : 'Mitspielen'}
                  </BigButton>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
