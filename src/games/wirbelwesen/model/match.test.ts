import assert from 'node:assert/strict'
import test from 'node:test'
import { ARENA } from '../config/arena.ts'
import { SCORING } from '../config/balance.ts'
import { advanceBattle, hand, newMatch, settle, throwBall } from './match.ts'
import { planOwlThrow } from './owl.ts'
import { isMoving, makeBody, plateAt, simulate } from './physics.ts'
import { tipFor } from './tips.ts'
import type { MatchState, Side } from './types.ts'

/** Kugel ruhig auf eine Platte legen (ohne Physik). */
function park(s: MatchState, side: Side, slot: number, plateId: number) {
  const unit = s.units[side][slot], plate = s.plates[plateId]
  unit.home = false
  const b = makeBody(unit, 0, 0, 0)
  Object.assign(b, { x: plate.x, y: plate.y, vx: 0, vy: 0 })
  s.bodies.push(b)
  return b
}

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

test('Physik: gleicher Wurf → gleiches Ergebnis, Kugel bleibt in der Schale', () => {
  const run = () => {
    const s = newMatch(0)
    const ball = makeBody(s.units[0][0], 1.25, -1.2, 0.8)
    const bodies = [ball]
    simulate(bodies, s.plates, 1 / 120, 4000)
    return bodies[0]
  }
  const a = run(), b = run()
  assert.equal(isMoving([a]), false)
  assert.deepEqual([a.x, a.y], [b.x, b.y])
  assert.ok(Math.hypot(a.x - ARENA.x, a.y - ARENA.y) <= ARENA.radius)
})

test('Wurf: Wesen verlässt die Hand, Daneben → zurück in die Hand', () => {
  const s = newMatch(0)
  assert.equal(throwBall(s, { slot: 1, power: 0.1, angle: -Math.PI / 2, spin: 0 })[0].type, 'throw')
  assert.equal(s.phase, 'roll')
  assert.equal(hand(s, 0).length, 2)
  simulate(s.bodies, s.plates, 1 / 120, 4000)
  const events = settle(s)
  if (!plateAt(s.plates, 300, 640)) assert.equal(events[0].type, 'miss')
  assert.equal(hand(s, 0).length, 3)
  assert.equal(s.turn, 1)
})

test('Plopp + Kampf: stärkeres Wesen holt die Platte, Verlierer −1 ♥', () => {
  const s = newMatch(0)
  // Flammo (Feuer, 340) gegen Moosel (Erde, 350) auf der Feuer-Platte (el1, Anführer Flammo) → +100 Platte +80 Element
  park(s, 0, 0, 0)
  park(s, 1, 1, 0)
  const events = settle(s)
  assert.deepEqual(events.map((e) => e.type), ['plopp', 'plopp', 'battle'])
  assert.equal(s.battle?.winner, 0)
  assert.equal(s.battle?.power[0].value, 340 + SCORING.plateBonus + SCORING.elementBonus)
  advanceBattle(s); advanceBattle(s)
  const done = advanceBattle(s)
  assert.equal(done[0].type, 'plateWon')
  assert.equal(s.score[0], 1)
  assert.equal(s.units[1][1].hp, SCORING.hearts - 1)
  assert.equal(s.bodies.length, 0)
  assert.equal(s.plates[0].wonBy, 0)
})

test('Schild-Platte: Gleichstand gewinnt, wer zuerst da war', () => {
  const s = newMatch(0)
  park(s, 1, 0, 2) // Glutkralle 330 zuerst
  settle(s)
  s.turn = 0
  park(s, 0, 2, 2) // Blubbo 310 + Wasser schlägt Feuer 80 = 390 gegen 330 + Schild 80 = 410
  settle(s)
  assert.equal(s.battle?.winner, 1)
  assert.deepEqual(s.battle?.power[1].bonuses.map((b) => b.kind), ['first'])
})

test('Drei Platten gewinnen die Partie', () => {
  const s = newMatch(0)
  for (const plate of [0, 1, 3]) {
    park(s, 0, 0, plate); park(s, 1, 0, plate)
    s.units[0][0].hp = 3
    s.units[1][0].hp = 3
    settle(s)
    while (s.phase === 'battle') advanceBattle(s)
    if (s.phase === 'over') break
  }
  assert.equal(s.phase, 'over')
  assert.ok(s.winner !== null && s.score[s.winner] === SCORING.platesToWin)
})

test('Alle Wesen auf dem Feld → sie werden zurückgerufen', () => {
  const s = newMatch(1)
  park(s, 0, 0, 0); park(s, 0, 1, 1); park(s, 0, 2, 3)
  const events = settle(s)
  assert.ok(events.some((e) => e.type === 'recall' && e.side === 0))
  assert.equal(hand(s, 0).length, 3)
})

test('Eule: plant einen gültigen Wurf, Tipp zeigt passendes Wesen', () => {
  const s = newMatch(1)
  for (const level of ['leicht', 'schlau'] as const) {
    const t = planOwlThrow(s, level, rng(7))
    assert.ok(hand(s, 1).some((u) => u.slot === t.slot))
    assert.ok(t.power > 0 && t.power < 1.4)
  }
  park(s, 1, 1, 3) // Moosel (Erde) steht → Feuer-Wesen ist der Tipp
  settle(s)
  assert.equal(tipFor(s, 0), 0)
})
