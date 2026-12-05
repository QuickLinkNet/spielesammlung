import type { GameResult, PlayerStats, StatsMap } from './types'

export function applyResult(stats: StatsMap, gameId: string, playerIds: string[], result: GameResult): StatsMap {
  const next: StatsMap = { ...stats }
  for (const id of playerIds) {
    const prev: PlayerStats = next[id]?.[gameId] ?? { played: 0, won: 0 }
    const won = result.winnerIds.includes(id)
    // Bestwert (z. B. wenigste Züge) zählt nur bei Solo-Spielen fair.
    const solo = playerIds.length === 1
    const bestEffort =
      solo && result.effort !== undefined
        ? Math.min(prev.bestEffort ?? Infinity, result.effort)
        : prev.bestEffort
    next[id] = {
      ...next[id],
      [gameId]: { played: prev.played + 1, won: prev.won + (won ? 1 : 0), bestEffort },
    }
  }
  return next
}

export function totalStars(stats: StatsMap, playerId: string): number {
  return Object.values(stats[playerId] ?? {}).reduce((sum, s) => sum + s.won, 0)
}
