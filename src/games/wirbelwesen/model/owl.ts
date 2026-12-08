import { LAUNCH } from '../config/arena.ts'
import { OWL, PHYSICS } from '../config/balance.ts'
import type { OwlLevel } from '../config/balance.ts'
import { hand } from './match.ts'
import { makeBody, plateAt, simulate } from './physics.ts'
import { powerOf } from './rules.ts'
import type { Body, MatchState, Side, Throw } from './types.ts'

/**
 * Die Eule probiert Würfe in derselben Physik durch und nimmt einen der besten –
 * leicht: aus den besten drei, ungenauer; schlau: den besten, fast punktgenau.
 */
export function planOwlThrow(s: MatchState, level: OwlLevel, rng: () => number = Math.random, side: Side = 1): Throw {
  const cfg = OWL[level]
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
        spin: rng() * 2 - 1,
      }
      const sim = s.bodies.map((b) => ({ ...b }))
      const ball = makeBody(unit, t.power, t.angle, t.spin)
      sim.push(ball)
      simulate(sim, s.plates, dt, Math.ceil(15 / dt))
      tried.push({ score: judge(s, sim, ball, side) + rng() * 4, t })
    }
  }
  tried.sort((a, b) => b.score - a.score)
  const pick = tried[Math.floor(rng() * Math.min(cfg.pickFromBest, tried.length))]?.t ?? { slot: hand(s, side)[0]?.slot ?? 0, angle: -Math.PI / 2, power: 0.6, spin: 0 }
  return {
    ...pick,
    angle: pick.angle + (rng() - 0.5) * cfg.aimNoise,
    power: pick.power + (rng() - 0.5) * cfg.powerNoise,
  }
}

/** Wie gut ist das Ergebnis eines gedachten Wurfs? */
function judge(s: MatchState, sim: Body[], ball: Body, side: Side): number {
  let score = 0
  const plate = plateAt(s.plates, ball.x, ball.y)
  if (!plate) score -= 30
  else {
    const on = (b: Body) => b !== ball && plateAt(s.plates, b.x, b.y) === plate
    const foe = sim.find((b) => on(b) && b.unit.side !== side)
    const mine = sim.some((b) => on(b) && b.unit.side === side)
    if (foe) {
      const me = { ...ball, open: true, landed: Infinity }
      score += powerOf(me, plate, foe).value > powerOf(foe, plate, me).value ? 120 : -40
    } else score += mine ? -10 : 45 + (plate.kind === ball.unit.creature.element ? 20 : 0)
  }
  // Wer wurde von einer Platte geschubst?
  sim.forEach((b, i) => {
    const before = s.bodies[i]
    if (b === ball || !before) return
    if (plateAt(s.plates, before.x, before.y) && !plateAt(s.plates, b.x, b.y)) score += b.unit.side === side ? -35 : 35
  })
  return score
}
