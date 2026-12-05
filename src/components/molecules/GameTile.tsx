import type { GameDefinition } from '../../core/types'
import './molecules.css'

interface Props {
  game: GameDefinition
  onClick: () => void
  delay?: number
}

export function GameTile({ game, onClick, delay = 0 }: Props) {
  const soon = game.status !== 'ready'
  return (
    <button
      className={`game-tile pop-in ${soon ? 'game-tile--soon' : ''}`}
      style={{ ['--gt' as string]: game.color, animationDelay: `${delay}s` }}
      onClick={onClick}
      disabled={soon}
    >
      <span className="game-tile__emoji">{game.emoji}</span>
      <span className="game-tile__title">{game.title}</span>
      <span className="game-tile__desc">{soon ? 'Kommt bald!' : game.description}</span>
      <span className="game-tile__meta">
        {game.maxPlayers > 1 ? `👫 1–${game.maxPlayers} Spieler` : '🙂 1 Spieler'}{game.online ? ' · 📱📱' : ''} · ab {game.minAge}
      </span>
    </button>
  )
}
