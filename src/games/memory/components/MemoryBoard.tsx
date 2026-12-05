import { useCallback } from 'react'
import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import type { MemoryLevel } from '../model/decks'
import type { MemoryView } from '../model/types'
import { MemoryCard } from './MemoryCard'
import styles from './MemoryBoard.module.css'

interface Props {
  view: Pick<MemoryView, 'cards' | 'open'>
  level: MemoryLevel
  players: User[]
  /** false = gerade nicht dran (online) oder Karten werden gerade gezeigt */
  active: boolean
  onFlip: (index: number) => void
}

/** Brett füllt den freien Platz; Karten bleiben quadratisch und passen ohne Scrollen. */
export function MemoryBoard({ view, level, players, active, onFlip }: Props) {
  const total = view.cards.length
  const colorOf = useCallback((id: number | null) => players.find((p) => p.id === id)?.color, [players])
  const vars = {
    '--cols-p': level.colsPortrait,
    '--rows-p': Math.ceil(total / level.colsPortrait),
    '--cols-l': level.colsLandscape,
    '--rows-l': Math.ceil(total / level.colsLandscape),
  } as CSSProperties

  return (
    <div className={`${styles.board} ${active ? '' : styles.waiting}`} style={vars}>
      {view.cards.map((card, i) => (
        <MemoryCard
          key={i}
          card={card}
          index={i}
          faceUp={card.matchedBy !== null || view.open.includes(i)}
          ownerColor={colorOf(card.matchedBy)}
          disabled={!active || view.open.length >= 2}
          onFlip={onFlip}
        />
      ))}
    </div>
  )
}
