// "Stufe wächst mit": rein und ohne Imports, damit es direkt mit Node getestet werden kann.

export interface RoundStat {
  userId: number
  solved: number
  mistakes: number
}

export interface LevelChange<L extends string = string> {
  userId: number
  from: L
  to: L
  direction: 'up' | 'down'
}

/** Aufstieg: fast das Ziel geschafft und kaum Fehler. Abstieg: mehr falsch als richtig. */
export const UP_ACCURACY = 0.85
export const DOWN_ACCURACY = 0.5
const MIN_ATTEMPTS_FOR_DOWN = 4

export function nextLevel<L extends string>(order: readonly L[], current: L, stat: RoundStat, goal: number): L {
  const index = order.indexOf(current)
  if (index < 0) return current
  const attempts = stat.solved + stat.mistakes
  const accuracy = attempts === 0 ? 0 : stat.solved / attempts
  if (stat.solved >= Math.ceil(goal * 0.8) && accuracy >= UP_ACCURACY && index < order.length - 1) return order[index + 1]
  if (attempts >= MIN_ATTEMPTS_FOR_DOWN && accuracy < DOWN_ACCURACY && index > 0) return order[index - 1]
  return current
}

/** Neue Stufen aller Spieler einer Runde + die Änderungen zum Anzeigen. */
export function progress<L extends string>(
  order: readonly L[],
  players: readonly { userId: number; level: L }[],
  stats: readonly RoundStat[],
  goal: number,
): { levels: Record<number, L>; changes: LevelChange<L>[] } {
  const levels: Record<number, L> = {}
  const changes: LevelChange<L>[] = []
  for (const p of players) {
    const stat = stats.find((s) => s.userId === p.userId) ?? { userId: p.userId, solved: 0, mistakes: 0 }
    const to = nextLevel(order, p.level, stat, goal)
    levels[p.userId] = to
    if (to !== p.level) changes.push({ userId: p.userId, from: p.level, to, direction: order.indexOf(to) > order.indexOf(p.level) ? 'up' : 'down' })
  }
  return { levels, changes }
}
