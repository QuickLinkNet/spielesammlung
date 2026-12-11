import assert from 'node:assert/strict'
import test from 'node:test'
import { SCORING } from '../config/balance.ts'
import { advanceBattle, canThrow, hand, newMatch, nextTurn, settle, throwBall } from './match.ts'
import { finaleCount, finaleOwner, finaleStanding, reasonTotal } from './finale.ts'
import { makeBody } from './physics.ts'
import type { MatchEvent, MatchState, OverReason, Side } from './types.ts'

/** Wesen steht aufgeploppt auf einer Platte (ohne Physik), offset = etwas daneben, damit zwei Wesen Platz haben. */
function park(s: MatchState, side: Side, slot: number, plateId: number, offset = 0) {
  const unit = s.units[side][slot], plate = s.plates[plateId]
  unit.home = false
  const b = makeBody(unit, 0, 0, 0)
  Object.assign(b, { x: plate.x + offset, y: plate.y, vx: 0, vy: 0, open: true, landed: ++s.landings })
  s.bodies.push(b)
  return b
}

const types = (events: MatchEvent[]) => events.map((e) => e.type)
const overOf = (events: MatchEvent[]) => {
  const e = events.at(-1)
  assert.ok(e?.type === 'over', 'Partie ist vorbei')
  return e
}

test('Kein Erobern mehr: allein auf der Platte bleibt einfach stehen, kein Punkt, kein Zurück', () => {
  const s = newMatch(0)
  park(s, 0, 1, 1)
  settle(s)
  nextTurn(s)
  assert.equal(s.plates[1].wonBy, null)
  assert.deepEqual(s.score, [0, 0])
  assert.equal(s.bodies.length, 1)
  assert.equal(finaleOwner(s, s.plates[1]), 0, 'zählt aber im Finale für dich')
})

test('Finale-Zählung: nur eine Seite drauf zählt, gemischt und Kampf-Platten nicht', () => {
  const s = newMatch(0)
  park(s, 0, 0, 0)
  park(s, 0, 1, 0, 20) // zwei eigene auf einer Platte = eine Platte
  park(s, 1, 0, 1)
  park(s, 0, 2, 2); park(s, 1, 1, 2, 20) // gemischt: zählt für niemanden
  s.plates[3].wonBy = 1
  s.score = [0, 1]
  assert.deepEqual(finaleCount(s), [1, 1])
  assert.deepEqual(finaleStanding(s), [1, 2])
  assert.equal(finaleOwner(s, s.plates[2]), null)
  assert.equal(finaleOwner(s, s.plates[3]), null)
})

test('Kampf bringt die Platte sofort, 3 Kampf-Platten = sofort Sieg (Finale-Zählung zählt dafür nicht)', () => {
  const s = newMatch(0)
  s.score = [2, 0]
  park(s, 0, 2, 4); park(s, 0, 1, 3) // zählen nur im Finale
  assert.deepEqual(finaleStanding(s), [4, 0])
  assert.equal(s.phase, 'aim', 'Finale-Stand allein beendet nichts')
  park(s, 0, 0, 0); park(s, 1, 0, 0, 20)
  s.units[1][0].hp = 1 // müde → verliert
  const events = settle(s)
  assert.ok(types(events).includes('battle'))
  const all = [...events, ...advanceBattle(s), ...advanceBattle(s), ...advanceBattle(s)]
  const won = all.find((e) => e.type === 'plateWon')
  assert.ok(won?.type === 'plateWon' && won.side === 0)
  assert.deepEqual(overOf(all).reason, { kind: 'plates' })
  assert.equal(s.score[0], SCORING.platesToWin)
  assert.equal(s.lastPlate, 0)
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

test('Boccia-Finale: Kampf-Platten + gezählte Platten, mehr gewinnt – Grund trennt beides', () => {
  const s = newMatch(0)
  s.score = [1, 2]
  s.plates[0].wonBy = 0; s.plates[1].wonBy = 1; s.plates[2].wonBy = 1
  park(s, 0, 0, 3); park(s, 0, 1, 4)
  s.throwsLeft = [0, 0]
  const over = overOf(nextTurn(s))
  assert.equal(over.winner, 0)
  assert.deepEqual(over.reason, { kind: 'gong', battles: [1, 2], counted: [2, 0], tie: null })
  assert.deepEqual(reasonTotal(over.reason), [3, 2])
})

test('Boccia-Finale Gleichstand: mehr Herzen, dann letzter Kampf, dann wer nicht anfing', () => {
  const s = newMatch(0)
  s.throwsLeft = [0, 0]
  park(s, 0, 0, 3); park(s, 1, 0, 1) // 1 : 1
  s.units[1][2].hp = 2
  const hearts = overOf(nextTurn(s))
  assert.ok(hearts.winner === 0 && hearts.reason.kind === 'gong' && hearts.reason.tie === 'hearts')
  const t = newMatch(0)
  t.throwsLeft = [0, 0]
  t.lastPlate = 0
  t.units[0][0].hp = 2; t.units[1][0].hp = 2
  const last = overOf(nextTurn(t))
  assert.ok(last.winner === 0 && last.reason.kind === 'gong' && last.reason.tie === 'last')
  const u = newMatch(0)
  u.throwsLeft = [0, 0]
  const start = overOf(nextTurn(u))
  assert.ok(start.winner === 1 && start.reason.kind === 'gong' && start.reason.tie === 'start')
  const v = newMatch(1)
  v.throwsLeft = [0, 0]
  v.turn = 1
  const start1 = overOf(nextTurn(v))
  assert.equal(start1.winner, 0, 'Eule fing an → du gewinnst den Gleichstand')
})

test('Alter Online-Grund (score statt battles/counted) wird noch gelesen', () => {
  const old = { kind: 'gong', score: [2, 1], tie: null } as unknown as OverReason
  assert.deepEqual(reasonTotal(old), [2, 1])
})

test('Hand leer → nur EIN Wesen kommt zurück, bevorzugt eins mit Team-Kollegen auf derselben Platte', () => {
  const s = newMatch(1, undefined, undefined, { throwLimit: true })
  park(s, 0, 0, 0)
  park(s, 0, 1, 3, -15)
  park(s, 0, 2, 3, 15)
  const events = nextTurn(s)
  const recall = events.find((e) => e.type === 'recall')
  assert.ok(recall?.type === 'recall' && recall.unit.slot === 1) // teilt Platte 3, früher gelandet als Platz 2
  assert.deepEqual(hand(s, 0).map((u) => u.slot), [1])
  assert.equal(s.bodies.length, 2)
})

test('Hand leer, alle allein → das zuerst gelandete Wesen kommt zurück', () => {
  const s = newMatch(1, undefined, undefined, { throwLimit: true })
  park(s, 0, 2, 0); park(s, 0, 0, 1); park(s, 0, 1, 3)
  const recall = nextTurn(s).find((e) => e.type === 'recall')
  assert.ok(recall?.type === 'recall' && recall.unit.slot === 2)
})
