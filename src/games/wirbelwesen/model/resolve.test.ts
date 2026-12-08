import assert from 'node:assert/strict'
import test from 'node:test'
import { PHYSICS, SCORING } from '../config/balance.ts'
import { SPIN_STEPS } from '../config/tricks.ts'
import { newMatch, plopp, settle, throwBall } from './match.ts'
import { planOwlThrow } from './owl.ts'
import { isMoving, makeBody, step } from './physics.ts'
import { cloneMatch, resolveThrow, rollOut } from './resolve.ts'
import { seeded } from './seed.ts'
import type { MatchState, Side } from './types.ts'

const UP = -Math.PI / 2

function park(s: MatchState, side: Side, slot: number, plateId: number) {
  const unit = s.units[side][slot], plate = s.plates[plateId]
  unit.home = false
  const b = makeBody(unit, 0, 0, 0)
  Object.assign(b, { x: plate.x, y: plate.y, vx: 0, vy: 0 })
  s.bodies.push(b)
  return b
}

/** Sucht eine Stärke, mit der der Wurf geradeaus auf einer Platte liegen bleibt (→ Plopp-Ring). */
function landingPower(s: MatchState): number {
  for (let p = 0.1; p < 1.2; p += 0.02) {
    const sim = cloneMatch(s)
    throwBall(sim, { slot: 0, power: p, angle: UP, spin: 0 })
    rollOut(sim)
    settle(sim)
    if (sim.phase === 'plopp') return p
  }
  throw new Error('keine Stärke landet auf einer Platte')
}

test('cloneMatch: Kopie ist unabhängig, Verweise zeigen in die Kopie', () => {
  const s = newMatch(0, ['leicht', 'normal'])
  park(s, 0, 0, 0)
  park(s, 1, 1, 0)
  settle(s)
  const c = cloneMatch(s)
  assert.ok(c.battle && s.battle)
  assert.equal(c.battle.fighters[0], c.bodies[0])
  assert.equal(c.battle.plate, c.plates[0])
  assert.equal(c.bodies[0].unit, c.units[0][0])
  c.bodies[0].x += 50
  c.units[0][0].hp = 0
  c.plates[0].wonBy = 1
  c.modes[0] = 'normal'
  assert.equal(s.bodies[0].x, s.plates[0].x)
  assert.equal(s.units[0][0].hp, SCORING.hearts)
  assert.equal(s.plates[0].wonBy, null)
  assert.deepEqual(s.modes, ['leicht', 'normal'])
})

test('resolveThrow rechnet genau wie das Spiel Schritt für Schritt', () => {
  const s = newMatch(0)
  park(s, 1, 0, 2)
  settle(s)
  s.turn = 0
  s.phase = 'aim'
  const t = { slot: 1, power: 0.9, angle: UP + 0.05, spin: 0.4, start: 2 as const, plopp: 1 as const }
  const a = cloneMatch(s)
  resolveThrow(a, t)
  // wie der MatchController: werfen, feste Schritte bis Stillstand, settle, Plopp-Ring
  const b = cloneMatch(s)
  throwBall(b, t)
  const h = 1 / PHYSICS.stepsPerSecond
  for (let n = 0; n < PHYSICS.maxRollSeconds * PHYSICS.stepsPerSecond && isMoving(b.bodies); n++) step(b.bodies, b.plates, h)
  settle(b)
  if (b.phase === 'plopp') plopp(b, 1)
  assert.deepEqual(a.bodies.map((x) => [x.x, x.y]), b.bodies.map((x) => [x.x, x.y]))
  assert.deepEqual([a.score, a.turn], [b.score, b.turn])
})

test('Alter Wurf (ohne Tricks) gilt weiter: normal, kein Kick, kein Mega', () => {
  const s = newMatch(0)
  resolveThrow(s, { slot: 0, power: 0.2, angle: UP, spin: 0 })
  assert.deepEqual(s.throws[0], { slot: 0, power: 0.2, angle: UP, spin: 0, start: 0, kick: null, plopp: 0, mega: false })
})

test('Plopp-Ring: Kugel wartet auf der Platte, Super-Plopp gibt den Plopp-Stern', () => {
  const s = newMatch(0)
  const power = landingPower(s)
  throwBall(s, { slot: 0, power, angle: UP, spin: 0, start: 1 })
  rollOut(s)
  assert.deepEqual(settle(s), [])
  assert.equal(s.phase, 'plopp')
  assert.equal(s.bodies[0].open, false)
  const events = plopp(s, 2)
  assert.equal(events[0].type, 'plopp')
  assert.equal(s.bodies[0].open && s.bodies[0].plopp, 2)
  assert.equal(s.throws[0].plopp, 2)
  assert.equal(s.throws[0].start, 1)
  assert.equal(s.turn, 1)
  assert.deepEqual(plopp(s, 2), []) // zweimal ploppen geht nicht
})

test('Plopp-Stern zählt im Kampf (+30 dreht den Schild-Kampf)', () => {
  const s = newMatch(0)
  park(s, 1, 0, 2) // Glutkralle 330 + Schild 80 = 410
  settle(s)
  s.turn = 0
  park(s, 0, 2, 2).plopp = 1 // Blubbo 310 + 80 Wasser schlägt Feuer + 30 Plopp-Stern = 420
  settle(s)
  assert.equal(s.battle?.winner, 0)
  assert.deepEqual(s.battle?.power[0].bonuses.map((b) => [b.kind, b.amount]), [['element', 80], ['star', 30]])
})

test('Blitzstart: gleiche Bahn, aber mehr Wucht schubst weiter', () => {
  const pushed = (start: 0 | 2) => {
    const s = newMatch(0)
    const foe = park(s, 1, 0, 2)
    foe.open = false
    resolveThrow(s, { slot: 0, power: 0.9, angle: UP, spin: 0, start })
    return Math.hypot(foe.x - 300, foe.y - 440)
  }
  assert.ok(pushed(2) > pushed(0) + 5)
})

test('Eule: gleicher Startwert → gleicher Plan, Güte wird vorher gewürfelt', () => {
  const s = newMatch(1)
  for (const level of ['leicht', 'schlau'] as const) {
    const a = planOwlThrow(s, level, seeded(5)), b = planOwlThrow(s, level, seeded(5))
    assert.deepEqual(a, b)
    assert.ok([0, 1, 2].includes(a.start) && [0, 1, 2].includes(a.plopp))
    assert.equal(a.kick, null)
    assert.ok((SPIN_STEPS as readonly number[]).includes(a.spin), `Drall ${a.spin} ist eine Stufe`)
  }
  assert.equal(s.bodies.length, 0) // das Original bleibt unberührt
})
