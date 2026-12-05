import type { PlayerResult, User } from '../../core/types'

/** Höchste Punktzahl gewinnt; Gleichstand = mehrere Gewinner. Solo gewinnt immer. */
export function toResults(players: User[], scores: Record<number, number>): PlayerResult[] {
  const best = Math.max(...players.map((p) => scores[p.id] ?? 0))
  return players.map((p) => ({ userId: p.id, score: scores[p.id] ?? 0, won: (scores[p.id] ?? 0) === best }))
}
