import type { MemoryCard } from './useMemoryGame'
import type { User } from '../../core/types'

interface Props {
  cards: MemoryCard[]
  open: number[]
  colsPortrait: number
  colsLandscape: number
  players: User[]
  /** false = gerade nicht dran (online): Karten sind nicht antippbar */
  active?: boolean
  onFlip: (index: number) => void
}

export function MemoryBoard({ cards, open, colsPortrait, colsLandscape, players, active = true, onFlip }: Props) {
  const colorOf = (id: number | null) => players.find((p) => p.id === id)?.color ?? '#3bd6a6'
  return (
    <div
      className={`memory-board ${active ? '' : 'is-waiting'}`}
      style={{
        ['--cols-p' as string]: colsPortrait,
        ['--rows-p' as string]: Math.ceil(cards.length / colsPortrait),
        ['--cols-l' as string]: colsLandscape,
        ['--rows-l' as string]: Math.ceil(cards.length / colsLandscape),
      }}
    >
      {cards.map((card, i) => {
        const faceUp = open.includes(i) || card.matchedBy !== null
        return (
          <button
            key={i}
            className={`memory-card ${faceUp ? 'is-up' : ''} ${card.matchedBy !== null ? 'is-matched' : ''}`}
            onClick={() => active && onFlip(i)}
            aria-label={faceUp && card.face ? card.face : 'verdeckte Karte'}
          >
            <span className="memory-card__inner">
              <span className="memory-card__back" />
              <span className="memory-card__front"
                style={card.matchedBy !== null ? { borderColor: colorOf(card.matchedBy) } : undefined}>
                {card.face}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
