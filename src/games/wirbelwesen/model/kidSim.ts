import { OWL } from '../config/balance.ts'
import type { OwlLevel } from '../config/balance.ts'
import { newMatch } from './match.ts'
import { planOwlThrow } from './owl.ts'
import type { OwlPlan } from './owl.ts'
import { resolveThrow } from './resolve.ts'
import { seeded } from './seed.ts'
import type { Rng } from './seed.ts'
import { owlDraft, randomTeam } from './teams.ts'
import type { Side, Throw } from './types.ts'

/**
 * Kind-Modell (Spieltest, etwa 5 Jahre): denkt wie die leichte Eule (sieht gute Würfe), trifft aber wackelig –
 * Richtung ±0,25 rad, Stärke ±30 %, Blitzstart/Super-Plopp selten. Damit wird gemessen, ob eine Eulen-Stufe
 * für die Jüngsten passt (Ziel Küken-Eule: das Kind gewinnt etwa 40–55 %).
 */
export const KID = { aim: 0.25, power: 0.3, tricks: [0.8, 0.15, 0.05] } as const

const KID_PLAN: OwlPlan = { ...OWL.leicht, aimNoise: 0, powerNoise: 0, start: KID.tricks, plopp: KID.tricks }

/** Höchstens so viele Würfe (Sicherheitsnetz; der Wurf-Zähler beendet nach 2 × 9). */
const MAX_THROWS = 80

export function kidThrow(plan: Throw, rng: Rng): Throw {
  return {
    ...plan,
    angle: plan.angle + (rng() * 2 - 1) * KID.aim,
    power: Math.max(0.15, plan.power * (1 + (rng() * 2 - 1) * KID.power)),
  }
}

/** Eine Partie Kind (Seite 0, Zufalls-Team) gegen die Eule dieser Stufe (sie wählt wie im Spiel). */
export function playKidMatch(seed: number, level: OwlLevel): Side | null {
  const rng = seeded(seed)
  const kid = randomTeam(rng)
  const s = newMatch((seed % 2) as Side, ['leicht', OWL[level].mode], [kid, owlDraft(kid, level, rng)])
  for (let n = 0; n < MAX_THROWS && s.phase !== 'over'; n++) {
    const t = s.turn === 0 ? kidThrow(planOwlThrow(s, KID_PLAN, rng, 0), rng) : planOwlThrow(s, level, rng, 1)
    resolveThrow(s, t)
  }
  return s.winner
}

/** Siegquote des Kinds gegen eine Eulen-Stufe (Partien ohne Sieger zählen nicht). */
export function kidWinRate(matches: number, level: OwlLevel, firstSeed = 1): number {
  let wins = 0, decided = 0
  for (let m = 0; m < matches; m++) {
    const w = playKidMatch(firstSeed + m, level)
    if (w === null) continue
    decided++
    if (w === 0) wins++
  }
  return decided ? wins / decided : 0
}
