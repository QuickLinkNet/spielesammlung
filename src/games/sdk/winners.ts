import type { PlayerResult, User } from '../../core/types'

/** Höchste Punktzahl gewinnt; Gleichstand = mehrere Gewinner. Solo gewinnt immer. */
export function winnersOf(players: User[], scores: Record<number, number>): User[] {
  const best = Math.max(...players.map((p) => scores[p.id] ?? 0))
  return players.filter((p) => (scores[p.id] ?? 0) === best)
}

export function toResults(players: User[], scores: Record<number, number>): PlayerResult[] {
  const winners = new Set(winnersOf(players, scores).map((w) => w.id))
  return players.map((p) => ({ userId: p.id, score: scores[p.id] ?? 0, won: winners.has(p.id) }))
}
