import { LAUNCH } from '../config/arena.ts'
import { OWL, PHYSICS, SCORING } from '../config/balance.ts'
import type { OwlLevel } from '../config/balance.ts'
import { abilityJudge } from './abilityEffects.ts'
import { finaleCount } from './finale.ts'
import { hand, throwBall } from './match.ts'
import { plateAt } from './physics.ts'
import { cloneMatch, resolveThrow, rollOut } from './resolve.ts'
import type { Rng } from './seed.ts'
import { nearestStep, rollGrade, spinOf } from './tricks.ts'
import type { MatchEvent, MatchState, Side, Throw } from './types.ts'

/** Wie eine Eule plant (Stufe aus OWL oder eigenes Profil, z. B. das Kind-Modell in kidSim.ts). */
export interface OwlPlan {
  tries: number
  pickFromBest: number
  aimNoise: number
  powerNoise: number
  exact: boolean
  /** Wert einer Platte, die im Boccia-Finale für mich zählt (wächst zum Schlussgong hin, siehe finaleWeight) */
  finale: number
  start: readonly number[]
  plopp: readonly number[]
  abilities: boolean
}

/**
 * Die Eule würfelt zuerst ihre Güte für Blitzstart und Super-Plopp, probiert dann Würfe (Drall auf Stufen gerundet) in derselben
 * Rechnung wie das Spiel (resolveThrow auf einer Kopie) und nimmt einen der besten –
 * leicht: aus den besten drei, ungenauer; schlau: den besten, fast punktgenau.
 */
export function planOwlThrow(s: MatchState, level: OwlLevel | OwlPlan, rng: Rng = Math.random, side: Side = 1): Throw {
  const cfg = typeof level === 'string' ? OWL[level] : level
  const start = rollGrade(cfg.start, rng), plopp = rollGrade(cfg.plopp, rng)
  const free = s.plates.filter((p) => p.wonBy === null)
  const from = LAUNCH[side]
  const dt = cfg.exact ? 1 / PHYSICS.stepsPerSecond : 1 / 60
  const tried: { score: number; t: Throw }[] = []
  for (const unit of hand(s, side)) {
    for (let k = 0; k < cfg.tries; k++) {
      const target = free[Math.floor(rng() * free.length)] ?? { x: 300, y: 440 }
      const t: Throw = {
        slot: unit.slot,
        angle: Math.atan2(target.y - from.y, target.x - from.x) + (rng() - 0.5) * 0.7,
        power: 0.3 + rng() * 0.9,
        // frei geplant, dann auf eine Drall-Stufe gerundet – genau so wirft sie später
        spin: spinOf(nearestStep(rng() * 2 - 1)),
        start, kick: null, plopp, mega: false,
      }
      const sim = cloneMatch(s)
      sim.turn = side
      sim.phase = 'aim'
      const events = resolveThrow(sim, t, dt)
      const smart = cfg.abilities ? abilityJudge(sim, events, side) : 0
      tried.push({ score: judge(sim, events, side, cfg) + smart + rng() * 4, t })
    }
  }
  tried.sort((a, b) => b.score - a.score)
  const fallback: Throw = { slot: hand(s, side)[0]?.slot ?? 0, angle: -Math.PI / 2, power: 0.6, spin: 0, start, kick: null, plopp, mega: false }
  const pick = tried[Math.floor(rng() * Math.min(cfg.pickFromBest, tried.length))]?.t ?? fallback
  return {
    ...pick,
    angle: pick.angle + (rng() - 0.5) * cfg.aimNoise,
    power: pick.power + (rng() - 0.5) * cfg.powerNoise,
  }
}

/**
 * Übungswiese (passive Eule mit `misses`): ein Wurf, der sicher daneben geht und nichts anrempelt –
 * was das Kind auf den Platten stehen hat, bleibt stehen; von allen solchen der, der am schnellsten still liegt. null = keiner gefunden.
 */
export function planMiss(s: MatchState, side: Side): Throw | null {
  const unit = hand(s, side)[0]
  if (!unit) return null
  const from = LAUNCH[side]
  let best: { t: Throw; steps: number } | null = null
  for (const power of [0.25, 0.35, 0.5, 0.7, 0.9]) {
    for (const turn of [0.55, -0.55, 0.8, -0.8, 1.1, -1.1, 0.3, -0.3]) {
      const angle = Math.atan2(300 - from.y, 300 - from.x) + turn
      const t: Throw = { slot: unit.slot, angle, power, spin: 0, start: 0, kick: null, plopp: 0, mega: false }
      const sim = cloneMatch(s)
      sim.turn = side
      sim.phase = 'aim'
      const events = resolveThrow(sim, t)
      if (!events.some((e) => e.type === 'miss') || events.some((e) => e.type === 'pushedOut' || e.type === 'plopp')) continue
      // kurz rollen lassen: ein Kind wartet nicht gern auf eine trödelnde Kugel
      const roll = cloneMatch(s)
      roll.turn = side
      roll.phase = 'aim'
      throwBall(roll, t)
      const steps = rollOut(roll)
      if (!best || steps < best.steps) best = { t, steps }
    }
  }
  return best?.t ?? null
}

/**
 * Wie viel ist eine im Finale gezählte Platte gerade wert? Früh wenig (es wird noch viel geschubst), zum Schlussgong hin
 * voll: dann eigene Platten sichern und Gegner von Platten schubsen. Ohne Wurf-Zähler (Übung) zählt nur der frühe Teil.
 */
export function finaleWeight(after: MatchState, finale: number): number {
  if (!after.rules.throwLimit) return finale * 0.25
  const total = 2 * SCORING.throwsPerSide
  const done = 1 - (after.throwsLeft[0] + after.throwsLeft[1]) / total
  return finale * (0.25 + 0.75 * done * done)
}

/**
 * Wie gut ist das Ergebnis eines gedachten Zugs? after = Partie nach dem Zug, events = was dabei passierte –
 * bis zum Beginn des Gegnerzugs (fällt dabei der Schlussgong, steckt das Finale im ±400 für Sieg/Niederlage).
 * Boccia-Finale: (meine − deine gezählten Platten) × finaleWeight – gegen Ende wichtiger.
 */
function judge(after: MatchState, events: MatchEvent[], side: Side, sense: { finale: number }): number {
  let score = 0
  if (after.phase !== 'over') {
    const n = finaleCount(after)
    score += (n[side] - n[1 - side]) * finaleWeight(after, sense.finale)
  }
  for (const e of events) {
    if (e.type === 'miss') score -= 30
    else if (e.type === 'over') score += e.winner === side ? 400 : -400
    else if (e.type === 'pushedOut') score += e.unit.side === side ? -35 : 35
    else if (e.type === 'plateWon') score += e.side === side ? 120 : -40
    else if (e.type === 'plopp' && e.body.unit.side === side && after.bodies.includes(e.body)) {
      // steht ohne Kampf auf einer Platte: frei = gut, neben eigenem Wesen = verschenkt
      const plate = plateAt(after.plates, e.body.x, e.body.y)
      if (!plate) continue
      const mate = after.bodies.some((b) => b !== e.body && b.unit.side === side && plateAt(after.plates, b.x, b.y) === plate)
      score += mate ? -10 : 45 + (plate.kind === e.body.unit.creature.element ? 20 : 0)
    }
  }
  return score
}
