import type { User } from '../../../core/types'
import type { MemoryDeck, MemoryLevel } from './decks'

export interface MemoryCard {
  /** null = verdeckt (online liefert der Server das Bild erst beim Aufdecken) */
  face: string | null
  matchedBy: number | null
}

/** Was Brett + Anzeige brauchen – gleich für lokal und online. */
export interface MemoryView {
  cards: MemoryCard[]
  open: number[]
  turnUserId: number
  moves: number
  scores: Record<number, number>
  finished: boolean
}

export interface MemoryConfig {
  mode: 'hier' | 'online'
  players: User[]
  deck: MemoryDeck
  level: MemoryLevel
}
