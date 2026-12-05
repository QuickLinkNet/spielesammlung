import { useEffect } from 'react'
import type { GameResult } from '../../core/types'
import { Avatar } from '../../components/atoms/Avatar'
import { BigButton } from '../../components/atoms/BigButton'
import { WinnerOverlay } from '../../components/organisms/WinnerOverlay'
import { useMemoryGame } from './useMemoryGame'
import { MemoryBoard } from './MemoryBoard'
import type { MemoryConfig } from './MemorySetup'

interface Props {
  config: MemoryConfig
  onFinish: (result: GameResult) => void
  onAgain: () => void
  onSetup: () => void
  onExit: () => void
}

export function MemoryPlay({ config, onFinish, onAgain, onSetup, onExit }: Props) {
  const { players, deck, level } = config
  const ids = players.map((p) => p.id)
  const game = useMemoryGame(deck.faces, level.pairs, ids)
  const duo = players.length > 1

  const best = Math.max(...ids.map((id) => game.scores[id]))
  const winners = duo ? players.filter((p) => game.scores[p.id] === best) : players

  useEffect(() => {
    if (game.finished) onFinish({ scores: game.scores, winnerIds: winners.map((w) => w.id), effort: game.moves })
  }, [game.finished]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="page memory memory--play">
      <header className="memory-hud">
        <button className="topbar__back" onClick={onSetup} aria-label="Zurück">⬅</button>
        <div className="memory-hud__players">
          {players.map((p) => (
            <div key={p.id} className={`memory-hud__player ${duo && game.currentPlayerId === p.id ? 'is-turn' : ''}`}
              style={{ ['--pc' as string]: p.color }}>
              <Avatar player={p} size={46} />
              <span className="memory-hud__name">{p.name}</span>
              <span className="memory-hud__score">{game.scores[p.id]}</span>
            </div>
          ))}
        </div>
        <span className="memory-hud__moves">🔁 {game.moves}</span>
      </header>

      {duo && (
        <p className="memory-turn" key={`${game.currentPlayerId}-${game.moves}`}>
          <b style={{ color: players[game.turn].color }}>{players[game.turn].name}</b> ist dran
        </p>
      )}

      <MemoryBoard cards={game.cards} open={game.open} level={level} players={players} onFlip={game.flip} />

      {game.finished && (
        <WinnerOverlay>
          <div className="memory-win__avatars">
            {winners.map((w) => <Avatar key={w.id} player={w} size={96} />)}
          </div>
          <h2 className="memory-win__title">
            {!duo ? `Super, ${players[0].name}!` : winners.length > 1 ? 'Unentschieden – ihr seid beide super!' : `${winners[0].name} gewinnt!`}
          </h2>
          <p className="muted">
            {duo ? players.map((p) => `${p.name}: ${game.scores[p.id]} Paare`).join(' · ') : `Alle Paare in ${game.moves} Zügen gefunden.`}
          </p>
          <div className="memory-win__actions">
            <BigButton size="lg" color="#3bd6a6" onClick={onAgain}>Nochmal 🔁</BigButton>
            <BigButton variant="soft" onClick={onSetup}>Einstellungen</BigButton>
            <BigButton variant="soft" onClick={onExit}>Andere Spiele</BigButton>
          </div>
        </WinnerOverlay>
      )}
    </main>
  )
}
