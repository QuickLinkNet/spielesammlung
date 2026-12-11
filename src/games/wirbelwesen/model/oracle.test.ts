import assert from 'node:assert/strict'
import test from 'node:test'
import { ABILITY } from '../config/abilities.ts'
import { SCORING } from '../config/balance.ts'
import { newMatch } from './match.ts'
import { makeBody } from './physics.ts'
import { emptyText, handPower, oracle, oracleSign } from './oracle.ts'
import { tipFor, tipRank } from './tips.ts'
import { findBattle } from './rules.ts'
import { starOf } from './tricks.ts'
import type { MatchState, Side } from './types.ts'

// Du: Moosel (Erde 350, Anführer → Erd-Platten 0+3), Flammo 340, Blubbo 310
// Gegner: Glimmi (Licht 310 → Licht-Platten 1+4), Huschel 300 (Buh!), Glutkralle 330
// Die Kraft ist hier fest (KRAFT) – die Tests prüfen die Rechnung, nicht das Balance-Tuning in config/creatures.ts.
const KRAFT: Record<string, number> = { moosel: 350, flammo: 340, blubbo: 310, glimmi: 310, huschel: 300, glutkralle: 330 }
const TEAMS = [['moosel', 'flammo', 'blubbo'], ['glimmi', 'huschel', 'glutkralle']] as const

function setup() {
  const s = newMatch(0, ['normal', 'normal'], TEAMS)
  for (const u of s.units.flat()) u.creature = { ...u.creature, kraft: KRAFT[u.creature.id] }
  return s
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

test('Tipp folgt dem Orakel: 🟢 vor 🟡 vor Bonus, kein Tipp auf ein Wesen mit nur 🔴', () => {
  const s = setup()
  const glimmi = park(s, 1, 0, 1) // Glimmi auf Licht-Platte: 410
  const glut = park(s, 1, 2, 4) // Glutkralle 330
  // 🟢 haben Flammo (340 + Mutflamme 20) und Blubbo (310 + Wasser schlägt Feuer 80) → das vordere: Flammo
  assert.equal(tipFor(s, 0), 1)
  glut.unit.creature = { ...glut.unit.creature, kraft: 450 }
  // jetzt nirgends 🟢, Flammo hat gegen Glimmi noch 🟡 (360 + 60 > 410)
  assert.equal(tipFor(s, 0), 1)
  glimmi.unit.creature = { ...glimmi.unit.creature, kraft: 500 }
  // überall 🔴 – früher war Blubbo (schlägt das Element) trotzdem der Tipp; jetzt zählen nur Bonus-Platten → Moosel
  assert.equal(tipFor(s, 0), 0)
})

test('Tipp: Gleichstand bleibt beim vorderen Wesen, nichts Gutes → kein Tipp', () => {
  const s = setup()
  assert.equal(tipFor(s, 0), 0) // alle haben Bonus-Platten (Schild 🛡️) → vorderstes
  for (const p of s.plates) p.wonBy = 1
  assert.equal(tipFor(s, 0), null)
  assert.equal(tipRank({ kind: 'fight', mine: 1, theirs: 2, foe: 'fire', verdict: 'lose', star: null }), 0)
  assert.ok(tipRank({ kind: 'fight', mine: 3, theirs: 2, foe: 'fire', verdict: 'win', star: null })
    > tipRank({ kind: 'fight', mine: 1, theirs: 2, foe: 'fire', verdict: 'star', star: 1 }))
  assert.ok(tipRank({ kind: 'fight', mine: 1, theirs: 2, foe: 'fire', verdict: 'star', star: 1 }) > tipRank({ kind: 'empty', bonus: 'plate', amount: 100 }))
})

test('Leere Platte ohne Bonus: „📍 zählt am Ende“ (Boccia-Finale) statt Erobern – in der Übung ohne Wurf-Zähler nichts', () => {
  const s = newMatch(0, undefined, [['flammo', 'blattzahn', 'blubbo'], ['moosel', 'huschel', 'pustel']])
  const plain = oracleSign(s, s.units[0][0], s.plates[1])
  assert.ok(plain?.kind === 'empty' && plain.bonus === null)
  assert.equal(emptyText(plain, true, '🔥', '🛡️'), '📍 zählt am Ende')
  assert.equal(emptyText(plain, false, '🔥', '🛡️'), null)
  const own = oracleSign(s, s.units[0][0], s.plates[3])
  assert.ok(own?.kind === 'empty' && own.bonus === 'plate')
  assert.equal(emptyText(own, true, '🔥', '🛡️'), `+${SCORING.plateBonus} 🔥`)
  const shield = oracleSign(s, s.units[0][0], s.plates[2])
  assert.ok(shield?.kind === 'empty' && shield.bonus === 'first')
  assert.equal(emptyText(shield, true, '🔥', '🛡️'), `🛡️ +${SCORING.shieldBonus} wer zuerst`)
})
