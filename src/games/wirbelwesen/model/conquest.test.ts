import assert from 'node:assert/strict'
import test from 'node:test'
import { SCORING } from '../config/balance.ts'
import { canThrow, hand, newMatch, nextTurn, settle, throwBall } from './match.ts'
import { makeBody } from './physics.ts'
import type { MatchEvent, MatchState, Side } from './types.ts'

/** Kugel ruhig auf eine Platte legen (ohne Physik), offset = etwas daneben, damit zwei Wesen Platz haben. */
function park(s: MatchState, side: Side, slot: number, plateId: number, offset = 0) {
  const unit = s.units[side][slot], plate = s.plates[plateId]
  unit.home = false
  const b = makeBody(unit, 0, 0, 0)
  Object.assign(b, { x: plate.x + offset, y: plate.y, vx: 0, vy: 0 })
  s.bodies.push(b)
  return b
}

const types = (events: MatchEvent[]) => events.map((e) => e.type)

test('Erobern: allein auf der Platte, Gegnerzug überstanden → Platte gehört dir, kein Herz weg', () => {
  const s = newMatch(0)
  park(s, 0, 1, 1)
  const end = settle(s) // dein Zug endet → du hältst
  assert.ok(types(end).includes('hold'))
  assert.equal(s.plates[1].held, 0)
  assert.equal(s.turn, 1)
  const back = nextTurn(s) // Eule tut nichts → dein Zug beginnt mit EROBERT
  const won = back.find((e) => e.type === 'conquer')
  assert.ok(won && won.type === 'conquer' && won.side === 0 && won.plate.id === 1)
  assert.equal(s.plates[1].wonBy, 0)
  assert.equal(s.score[0], 1)
  assert.equal(s.lastPlate, 0)
  assert.equal(s.units[0][1].hp, SCORING.hearts)
  assert.equal(hand(s, 0).length, 3)
})

test('Erobern: Halter rausgeschubst → Halten beginnt neu', () => {
  const s = newMatch(0)
  const b = park(s, 0, 1, 1)
  settle(s)
  s.bodies.splice(s.bodies.indexOf(b), 1) // Eule schubst raus
  b.unit.home = true
  const back = nextTurn(s)
  assert.ok(!types(back).includes('conquer'))
  assert.equal(s.plates[1].held, null)
  park(s, 0, 1, 1) // wieder gelandet: hält neu, erobert erst nach dem nächsten Gegnerzug
  assert.ok(types(settle(s)).includes('hold'))
  assert.equal(s.score[0], 0)
})

test('Erobern: kommt ein Gegner dazu, gibt es Kampf statt Eroberung', () => {
  const s = newMatch(0)
  park(s, 0, 0, 0)
  settle(s)
  park(s, 1, 1, 0, 20)
  const events = settle(s)
  assert.ok(types(events).includes('battle'))
  assert.ok(!types(events).includes('conquer'))
})

test('Ohne Erobern-Regel (Übungswiese) wird nichts gehalten', () => {
  const s = newMatch(0, undefined, undefined, { conquer: false, throwLimit: false })
  park(s, 0, 1, 1)
  assert.ok(!types(settle(s)).includes('hold'))
  assert.ok(!types(nextTurn(s)).includes('conquer'))
  assert.equal(s.throwsLeft[0], SCORING.throwsPerSide)
})

test('Wurf-Zähler: jeder Wurf kostet einen, bei 0 geht es zur anderen Seite (pass)', () => {
  const s = newMatch(0)
  throwBall(s, { slot: 0, power: 0.5, angle: -Math.PI / 2, spin: 0 })
  assert.equal(s.throwsLeft[0], SCORING.throwsPerSide - 1)
  s.bodies.length = 0
  s.units[0][0].home = true
  s.thrown = null
  s.throwsLeft[1] = 0
  const events = nextTurn(s)
  assert.deepEqual(types(events).slice(-2), ['pass', 'turn'])
  assert.equal(s.turn, 0)
  s.throwsLeft[0] = 0
  assert.equal(canThrow(s), false)
})

test('Schlussgong: beide leer → mehr Platten gewinnt, Grund steht dabei', () => {
  const s = newMatch(0)
  s.score = [1, 2]
  s.throwsLeft = [0, 0]
  const events = nextTurn(s)
  const over = events.at(-1)
  assert.ok(over?.type === 'over' && over.winner === 1)
  assert.deepEqual(over.type === 'over' && over.reason, { kind: 'gong', score: [1, 2], tie: null })
})

test('Schlussgong: erst überstandenes Halten auflösen, frisches zählt nicht', () => {
  const s = newMatch(1)
  park(s, 1, 0, 0)
  settle(s) // Eule hält Platte 0, du bist dran
  s.throwsLeft = [0, 0]
  park(s, 0, 0, 3) // dein letzter Wurf: allein auf Platte 3 – zu spät zum Erobern
  const events = settle(s)
  assert.ok(types(events).includes('conquer'))
  const over = events.at(-1)
  assert.ok(over?.type === 'over' && over.winner === 1)
  assert.deepEqual(s.score, [0, 1])
})

test('Schlussgong Gleichstand: mehr Wesen auf Platten, dann Herzen, dann letzte Platte, dann wer nicht anfing', () => {
  const s = newMatch(0)
  s.throwsLeft = [0, 0]
  park(s, 1, 0, 2)
  const field = nextTurn(s).at(-1)
  assert.ok(field?.type === 'over' && field.winner === 1 && field.reason.kind === 'gong' && field.reason.tie === 'field')
  const t = newMatch(0, undefined, undefined, { conquer: false, throwLimit: true })
  t.throwsLeft = [0, 0]
  t.units[1][0].hp = 2
  const hearts = nextTurn(t).at(-1)
  assert.ok(hearts?.type === 'over' && hearts.winner === 0 && hearts.reason.kind === 'gong' && hearts.reason.tie === 'hearts')
  const u = newMatch(0)
  u.throwsLeft = [0, 0]
  const start = nextTurn(u).at(-1)
  assert.ok(start?.type === 'over' && start.winner === 1 && start.reason.kind === 'gong' && start.reason.tie === 'start')
})

test('Hand leer → nur EIN Wesen kommt zurück, bevorzugt eins mit Team-Kollegen auf derselben Platte', () => {
  const s = newMatch(1, undefined, undefined, { conquer: false, throwLimit: true })
  park(s, 0, 0, 0)
  park(s, 0, 1, 3, -15)
  park(s, 0, 2, 3, 15)
  const events = settle(s)
  const recall = events.find((e) => e.type === 'recall')
  assert.ok(recall?.type === 'recall' && recall.unit.slot === 1) // teilt Platte 3, früher gelandet als Platz 2
  assert.deepEqual(hand(s, 0).map((u) => u.slot), [1])
  assert.equal(s.bodies.length, 2)
})

test('Hand leer, alle allein → das zuerst gelandete Wesen kommt zurück', () => {
  const s = newMatch(1, undefined, undefined, { conquer: false, throwLimit: true })
  park(s, 0, 2, 0); park(s, 0, 0, 1); park(s, 0, 1, 3)
  const recall = settle(s).find((e) => e.type === 'recall')
  assert.ok(recall?.type === 'recall' && recall.unit.slot === 2)
})
