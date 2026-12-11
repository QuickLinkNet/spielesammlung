import { CREATURES } from '../config/creatures.ts'
import type { OwlLevel } from '../config/balance.ts'
import { newMatch } from './match.ts'
import { planOwlThrow } from './owl.ts'
import { resolveThrow } from './resolve.ts'
import { seeded } from './seed.ts'
import { randomTeam } from './teams.ts'
import type { Rng } from './seed.ts'
import type { Side } from './types.ts'

/**
 * Balance-Rechnung: Eule gegen Eule über viele gesäte Partien (für model/balance.test.ts und zum Tunen).
 * Beide Seiten bekommen ein Zufalls-Team (3 verschiedene Elemente, kein Wesen doppelt), sonst ist alles gleich.
 */
export interface BalanceResult {
  /** je Wesen: Partien, Siege, Siegquote (0–1) */
  creatures: Record<string, { games: number; wins: number; rate: number }>
  /** Partien ohne Sieger (Sicherheitsnetz MAX_THROWS erreicht – mit Wurf-Zähler + Schlussgong praktisch nie) */
  undecided: number
  matches: number
}

/** Höchstens so viele Würfe pro Partie (Sicherheitsnetz; normal ~9–12, spätestens nach 2 × 9 Würfen kommt der Schlussgong). */
const MAX_THROWS = 80

export function playOwlMatch(seed: number, level: OwlLevel): { teams: [string[], string[]]; winner: Side | null } {
  const rng: Rng = seeded(seed)
  const a = randomTeam(rng), b = randomTeam(rng, a)
  const teams: [string[], string[]] = [[...a], [...b]]
  const s = newMatch((seed % 2) as Side, ['normal', 'normal'], teams)
  for (let n = 0; n < MAX_THROWS && s.phase !== 'over'; n++) resolveThrow(s, planOwlThrow(s, level, rng, s.turn))
  return { teams, winner: s.winner }
}

export function runBalance(matches: number, level: OwlLevel, firstSeed = 1): BalanceResult {
  const creatures: BalanceResult['creatures'] = Object.fromEntries(CREATURES.map((c) => [c.id, { games: 0, wins: 0, rate: 0 }]))
  let undecided = 0
  for (let m = 0; m < matches; m++) {
    const { teams, winner } = playOwlMatch(firstSeed + m, level)
    if (winner === null) { undecided++; continue }
    teams.forEach((team, side) => team.forEach((id) => {
      creatures[id].games++
      if (side === winner) creatures[id].wins++
    }))
  }
  for (const c of Object.values(creatures)) c.rate = c.games ? c.wins / c.games : 0
  return { creatures, undecided, matches }
}
