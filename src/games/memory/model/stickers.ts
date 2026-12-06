import type { User } from '../../../core/types'
import type { RoundAward } from '../../../stickers/award'
import { winnersOf } from '../../sdk/winners'

/**
 * Memory-Sticker: jeder bekommt einen; selten gibt es für den Sieg zu zweit
 * oder allein mit wenigen Zügen. only = online nur das eigene Konto (jedes Gerät gibt seinen).
 */
export function memoryAwards(players: User[], scores: Record<number, number>, moves: number, pairs: number, only?: number): RoundAward[] {
  const winners = new Set(winnersOf(players, scores).map((w) => w.id))
  return players
    .filter((p) => only === undefined || p.id === only)
    .map((p) => ({
      userId: p.id,
      perfect: players.length > 1 ? winners.has(p.id) && winners.size === 1 : moves <= pairs * 2,
      levelUp: false,
    }))
}
