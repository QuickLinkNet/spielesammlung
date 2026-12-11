import assert from 'node:assert/strict'
import test from 'node:test'
import { creatureById } from '../config/creatures.ts'
import { SCORING } from '../config/balance.ts'
import { advantageOf, beatenBy, BEATS, CIRCLES, ELEMENT_ORDER } from '../config/elements.ts'
import { advanceBattle, newMatch, setSpin, settle } from './match.ts'
import { makeBody } from './physics.ts'
import type { MatchState, Side } from './types.ts'

function park(s: MatchState, side: Side, slot: number, plateId: number) {
  const unit = s.units[side][slot], plate = s.plates[plateId]
  unit.home = false
  const b = makeBody(unit, 0, 0, 0)
  Object.assign(b, { x: plate.x, y: plate.y, vx: 0, vy: 0 })
  s.bodies.push(b)
  return b
}

test('Zwei Kreise: jedes Element schlägt genau eins im eigenen Kreis, zwischen den Kreisen kein Vorteil', () => {
  for (const { ring } of CIRCLES) ring.forEach((el, k) => assert.equal(BEATS[el], ring[(k + 1) % 3]))
  for (const el of ELEMENT_ORDER) assert.equal(BEATS[beatenBy(el)], el)
  assert.equal(advantageOf('water', 'fire'), 0)
  assert.equal(advantageOf('fire', 'water'), 1)
  assert.equal(advantageOf('fire', 'wind'), null)
  assert.equal(advantageOf('light', 'light'), null)
  assert.equal(advantageOf('wind', 'light'), 0)
})

test('Element-Platten: el1 = dein Anführer (vorn links), el2 = Anführer der Eule, punktsymmetrisch', () => {
  const s = newMatch(0, ['leicht', 'leicht'], [['huschel', 'flammo', 'blubbo'], ['pustel', 'moosel', 'wellix']])
  const kinds = s.plates.map((p) => [p.x, p.y, p.kind, p.leader])
  assert.deepEqual(kinds, [[195, 295, 'shadow', 0], [405, 295, 'wind', 1], [300, 440, 'shield', null], [195, 585, 'shadow', 0], [405, 585, 'wind', 1]])
  for (const p of s.plates) {
    const twin = s.plates.find((q) => q.x === 600 - p.x && q.y === 880 - p.y)
    assert.ok(twin && (p.leader === null ? twin.kind === p.kind : twin.leader === 1 - p.leader))
  }
})

test('Müde: −30 je fehlendem Herz, Element-Vorteil steht im Kampf', () => {
  const s = newMatch(0)
  s.units[0][0].hp = 1 // Flammo, 2 Herzen weg
  park(s, 0, 0, 0) // Flammo auf Feuer (el1)
  park(s, 1, 1, 0) // Moosel (Erde)
  settle(s)
  assert.equal(s.battle?.advantage, 0)
  assert.deepEqual(s.battle?.power[0].bonuses.map((b) => [b.kind, b.amount]),
    [['plate', SCORING.plateBonus], ['element', SCORING.elementBonus], ['tired', -2 * SCORING.tiredPerHeart]])
  assert.equal(s.battle?.power[0].value, creatureById('flammo').kraft + 100 + 80 - 60)
  advanceBattle(s); advanceBattle(s)
  const won = advanceBattle(s).find((e) => e.type === 'plateWon')
  assert.ok(won && won.type === 'plateWon' && won.battle.advantage === 0)
})

test('Kampf: pro Seite kämpft das Wesen mit dem höchsten Gesamtwert (inkl. Boni)', () => {
  const s = newMatch(1)
  park(s, 0, 1, 3) // Blattzahn 300 auf Feuer-Platte
  park(s, 0, 0, 3) // Flammo 340 +100 Feuer-Platte = 440
  settle(s)
  s.turn = 1
  park(s, 1, 2, 3) // Wellix (Wasser) schlägt Flammo
  settle(s)
  assert.equal(s.battle?.fighters[0].unit.creature.id, 'flammo')
})

test('Drall-Rad: Stufe bleibt pro Seite gemerkt, Plopp meldet die Platte', () => {
  const s = newMatch(0)
  assert.deepEqual(s.spinSteps, [2, 2])
  assert.equal(setSpin(s, 0, 4), 4)
  assert.equal(setSpin(s, 1, -2), 0)
  assert.deepEqual(s.spinSteps, [4, 0])
  park(s, 0, 0, 2)
  const e = settle(s).find((x) => x.type === 'plopp')
  assert.ok(e && e.type === 'plopp' && e.plate?.kind === 'shield')
})
