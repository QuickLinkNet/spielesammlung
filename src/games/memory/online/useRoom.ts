import type { Room } from '../../../core/api/rooms'
import { useRoomState } from '../../sdk/online/useRoomState'
import type { MemoryCard } from '../model/types'

/** Sicht, die der Server für Memory liefert. */
export interface MemoryServerView {
  cards: MemoryCard[]
  open: number[]
  turnUserId: number
  moves: number
  scores: Record<string, number>
  finished: boolean
}

export type MemoryRoom = Room<MemoryServerView>

/** Hält einen Memory-Raum aktuell (siehe useRoomState). */
export const useRoom = (code: string) => useRoomState<MemoryServerView>(code)

export function numericScores(scores: Record<string, number>): Record<number, number> {
  return Object.fromEntries(Object.entries(scores).map(([k, v]) => [Number(k), v]))
}
