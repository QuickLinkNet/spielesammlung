import type { ReactNode } from 'react'
import type { User } from '../../core/types'
import { Avatar } from '../../components/atoms/Avatar'
import { WinnerOverlay } from '../../components/organisms/WinnerOverlay'

interface HudProps {
  players: User[]
  scores: Record<number, number>
  turnUserId: number
  moves: number
  onBack: () => void
  meId?: number
}

export function MemoryHud({ players, scores, turnUserId, moves, onBack, meId }: HudProps) {
  const multi = players.length > 1
  const current = players.find((p) => p.id === turnUserId)
  return (
    <>
      <header className="memory-hud">
        <button className="topbar__back" onClick={onBack} aria-label="Zurück">⬅</button>
        <div className="memory-hud__players">
          {players.map((p) => (
            <div key={p.id} className={`memory-hud__player ${multi && turnUserId === p.id ? 'is-turn' : ''}`}
              style={{ ['--pc' as string]: p.color }}>
              <Avatar player={p} size={42} />
              <span className="memory-hud__name">{p.name}</span>
              <span className="memory-hud__score">{scores[p.id] ?? 0}</span>
            </div>
          ))}
        </div>
        <span className="memory-hud__moves">🔁 {moves}</span>
      </header>
      {multi && current && (
        <p className="memory-turn" key={`${turnUserId}-${moves}`}>
          {meId === undefined ? (
            <><b style={{ color: current.color }}>{current.name}</b> ist dran</>
          ) : meId === turnUserId ? (
            <b style={{ color: current.color }}>Du bist dran!</b>
          ) : (
            <>Warte auf <b style={{ color: current.color }}>{current.name}</b> …</>
          )}
        </p>
      )}
    </>
  )
}

interface ResultProps {
  players: User[]
  scores: Record<number, number>
  moves: number
  children: ReactNode
}

export function MemoryResult({ players, scores, moves, children }: ResultProps) {
  const best = Math.max(...players.map((p) => scores[p.id] ?? 0))
  const winners = players.length > 1 ? players.filter((p) => (scores[p.id] ?? 0) === best) : players
  const title = players.length === 1 ? `Super, ${players[0].name}!`
    : winners.length > 1 ? 'Unentschieden – ihr seid alle super!' : `${winners[0].name} gewinnt!`
  return (
    <WinnerOverlay>
      <div className="memory-win__avatars">{winners.map((w) => <Avatar key={w.id} player={w} size={96} />)}</div>
      <h2 className="memory-win__title">{title}</h2>
      <p className="muted">
        {players.length > 1 ? players.map((p) => `${p.name}: ${scores[p.id] ?? 0} Paare`).join(' · ')
          : `Alle Paare in ${moves} Zügen gefunden.`}
      </p>
      <div className="memory-win__actions">{children}</div>
    </WinnerOverlay>
  )
}

export function winnersOf(players: User[], scores: Record<number, number>): number[] {
  const best = Math.max(...players.map((p) => scores[p.id] ?? 0))
  return players.filter((p) => (scores[p.id] ?? 0) === best).map((p) => p.id)
}

