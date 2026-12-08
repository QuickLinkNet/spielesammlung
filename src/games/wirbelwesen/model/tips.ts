import { SPIN } from '../config/balance.ts'
import { BEATS } from '../config/elements.ts'
import { hand } from './match.ts'
import { plateAt } from './physics.ts'
import type { MatchState, Side } from './types.ts'

/**
 * Tipp für Kinder: welches Wesen passt gerade am besten?
 * +3 je Gegner-Wesen auf dem Feld, das es schlägt · +1 je freie Platte seines Elements.
 */
export function tipFor(s: MatchState, side: Side): number | null {
  let best: { score: number; slot: number } | null = null
  for (const u of hand(s, side)) {
    let score = 0
    for (const b of s.bodies) if (b.open && b.unit.side !== side && BEATS[u.creature.element] === b.unit.creature.element) score += 3
    for (const p of s.plates) {
      if (p.wonBy === null && p.kind === u.creature.element && !s.bodies.some((b) => b.open && plateAt(s.plates, b.x, b.y) === p)) score += 1
    }
    if (score > 0 && (!best || score > best.score)) best = { score, slot: u.slot }
  }
  return best?.slot ?? null
}

/** Stellung des Drall-Zeigers (−1 … 1) – Anzeige und Wurf lesen dieselbe Uhr. */
export const spinAt = (seconds: number) => Math.sin(seconds * SPIN.speed)
export const spinNow = () => spinAt(performance.now() / 1000)
