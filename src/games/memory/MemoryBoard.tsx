import type { MemoryCard } from './useMemoryGame'
import type { MemoryLevel } from './decks'
import type { Player } from '../../core/types'

interface Props {
  cards: MemoryCard[]
  open: number[]
  level: MemoryLevel
  players: Player[]
  onFlip: (index: number) => void
}

export function MemoryBoard({ cards, open, level, players, onFlip }: Props) {
  const colorOf = (id: string | null) => players.find((p) => p.id === id)?.color ?? '#3bd6a6'
  return (
    <div
      className="memory-board"
      style={{
        ['--cols-p' as string]: level.colsPortrait,
        ['--rows-p' as string]: Math.ceil((level.pairs * 2) / level.colsPortrait),
        ['--cols-l' as string]: level.colsLandscape,
        ['--rows-l' as string]: Math.ceil((level.pairs * 2) / level.colsLandscape),
      }}
    >
      {cards.map((card, i) => {
        const faceUp = open.includes(i) || card.matchedBy !== null
        return (
          <button
            key={card.uid}
            className={`memory-card ${faceUp ? 'is-up' : ''} ${card.matchedBy ? 'is-matched' : ''}`}
            onClick={() => onFlip(i)}
            aria-label={faceUp ? card.face : 'verdeckte Karte'}
          >
            <span className="memory-card__inner">
              <span className="memory-card__back" />
              <span className="memory-card__front" style={card.matchedBy ? { borderColor: colorOf(card.matchedBy) } : undefined}>
                {card.face}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
