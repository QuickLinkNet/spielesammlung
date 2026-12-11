import assert from 'node:assert/strict'
import test from 'node:test'
import { ABILITY } from '../config/abilities.ts'
import { SCORING } from '../config/balance.ts'
import { newMatch } from './match.ts'
import { makeBody } from './physics.ts'
import { handPower, oracle, oracleSign } from './oracle.ts'
import { findBattle } from './rules.ts'
import { starOf } from './tricks.ts'
import type { MatchState, Side } from './types.ts'

// Du: Moosel (Erde 350, Anführer → Erd-Platten 0+3), Flammo, Blubbo · Gegner: Glimmi (Licht 310 → Licht-Platten 1+4), Huschel (Buh!), Glutkralle
const TEAMS = [['moosel', 'flammo', 'blubbo'], ['glimmi', 'huschel', 'glutkralle']] as const

function setup() {
  return newMatch(0, ['normal', 'normal'], TEAMS)
}

/** Wesen offen mitten auf eine Platte stellen (landet nach allen anderen). */
function park(s: MatchState, side: Side, slot: number, plateId: number) {
  const unit = s.units[side][slot], plate = s.plates[plateId]
  unit.home = false
  const b = makeBody(unit, 0, 0, 0)
  Object.assign(b, { x: plate.x, y: plate.y, vx: 0, vy: 0, open: true, landed: ++s.landings })
  s.bodies.push(b)
  return b
}

/** Schild ohne Gegner-Element (das prüft ein eigener Test) */
function sign(s: MatchState, slot: number, plateId: number) {
  const o = oracleSign(s, s.units[0][slot], s.plates[plateId])
  if (o?.kind !== 'fight') return o
  const { foe: _, ...rest } = o
  return rest
}

test('Orakel: gewinnst – eigene Element-Platte zählt, gleiche Zahl wie im echten Kampf', () => {
  const s = setup()
  park(s, 1, 0, 0) // Glimmi auf Erd-Platte
  const o = sign(s, 0, 0)
  assert.deepEqual(o, { kind: 'fight', mine: 350 + SCORING.plateBonus, theirs: 310, verdict: 'win', star: null })
  const raw = oracleSign(s, s.units[0][0], s.plates[0])
  assert.equal(raw?.kind === 'fight' && raw.foe, 'light')
  park(s, 0, 0, 0) // jetzt wirklich hin → derselbe Kampf
  const b = findBattle(s)
  assert.ok(b)
  assert.equal(b.power[0].value, 450)
  assert.equal(b.power[1].value, 310)
})

test('Orakel: knapp – Schild für den Verteidiger, nur perfekter Super-Plopp reicht', () => {
  const s = setup()
  park(s, 1, 0, 2) // Glimmi zuerst auf dem Schild: 310 + 80
  const o = sign(s, 0, 2)
  assert.deepEqual(o, { kind: 'fight', mine: 350, theirs: 310 + SCORING.shieldBonus, verdict: 'star', star: 2 })
  assert.ok(350 + starOf(1) < 390 && 350 + starOf(2) > 390)
})

test('Orakel: zu stark – Gleichstand mit Super-Plopp gewinnt der Verteidiger', () => {
  const s = setup()
  park(s, 1, 0, 1) // Glimmi auf Licht-Platte: 410
  const o = sign(s, 0, 1)
  assert.deepEqual(o, { kind: 'fight', mine: 350, theirs: 410, verdict: 'lose', star: null })
  assert.equal(350 + starOf(2), 410) // genau gleich → wer zuerst da war
})

test('Orakel: Element-Vorteil zählt (Wasser schlägt Feuer)', () => {
  const s = setup()
  park(s, 1, 2, 4) // Glutkralle 330
  const o = sign(s, 2, 4) // Blubbo 310 + 80
  assert.deepEqual(o, { kind: 'fight', mine: 310 + SCORING.elementBonus, theirs: 330, verdict: 'win', star: null })
})

test('Orakel: Buh! macht mich schwächer, müde auch', () => {
  const s = setup()
  park(s, 1, 1, 4) // Huschel 300 mit Buh!
  assert.deepEqual(sign(s, 0, 4), { kind: 'fight', mine: 350 - ABILITY.buh, theirs: 300, verdict: 'win', star: null })
  s.units[0][0].hp = 1
  const tired = 350 - ABILITY.buh - 2 * SCORING.tiredPerHeart
  assert.deepEqual(sign(s, 0, 4), { kind: 'fight', mine: tired, theirs: 300, verdict: 'star', star: 2 })
})

test('Orakel: leere Platten zeigen den Bonus, eigene Platte nichts', () => {
  const s = setup()
  assert.deepEqual(sign(s, 0, 0), { kind: 'empty', bonus: 'plate', amount: SCORING.plateBonus })
  assert.deepEqual(sign(s, 0, 2), { kind: 'empty', bonus: 'first', amount: SCORING.shieldBonus })
  assert.deepEqual(sign(s, 0, 1), { kind: 'empty', bonus: null, amount: 0 })
  park(s, 0, 1, 3)
  assert.deepEqual(sign(s, 0, 3), { kind: 'own' })
  s.plates[4].wonBy = 1
  assert.equal(sign(s, 0, 4), null)
})

test('Orakel: nur im eigenen Zug beim Zielen, nur für ein Wesen in der Hand', () => {
  const s = setup()
  assert.equal(oracle(s, 0).length, 5)
  assert.equal(oracle(s, 1).length, 0)
  s.phase = 'roll'
  assert.equal(oracle(s, 0).length, 0)
  s.phase = 'aim'
  s.units[0][0].home = false
  assert.equal(oracle(s, 0).length, 0)
})

test('Hand-Karte: Kraft inkl. müde', () => {
  const s = setup()
  const u = s.units[0][0]
  assert.deepEqual(handPower(u), { value: 350, tired: 0 })
  u.hp = 2
  assert.deepEqual(handPower(u), { value: 350 - SCORING.tiredPerHeart, tired: SCORING.tiredPerHeart })
})
