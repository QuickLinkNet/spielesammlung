import assert from 'node:assert/strict'
import test from 'node:test'
import { ABILITY } from '../config/abilities.ts'
import { PLATE_SIZE } from '../config/arena.ts'
import { PHYSICS } from '../config/balance.ts'
import { newMatch, plopp, settle, throwBall } from './match.ts'
import { makeBody, plateAt, step } from './physics.ts'
import { rollOut } from './resolve.ts'
import type { AbilityEvent, Body, MatchEvent, MatchState, Side } from './types.ts'

const H = 1 / PHYSICS.stepsPerSecond
const abilities = (events: readonly MatchEvent[]) => events.filter((e): e is AbilityEvent => e.type === 'ability').map((e) => e.ability)

function match(mine: string[], foes: string[]): MatchState {
  const s = newMatch(0, ['normal', 'normal'], [mine, foes])
  s.phase = 'aim'
  return s
}

/** Wesen offen (aufgeploppt) an (x, y) hinstellen. */
function stand(s: MatchState, side: Side, slot: number, x: number, y: number): Body {
  const unit = s.units[side][slot]
  unit.home = false
  const b = makeBody(unit, 0, 0, 0)
  Object.assign(b, { x, y, vx: 0, vy: 0, open: true, landed: ++s.landings })
  s.bodies.push(b)
  return b
}

/** Rollende Kugel an (x, y) mit Tempo (vx, vy). */
function roll(s: MatchState, side: Side, slot: number, x: number, y: number, vx: number, vy: number): Body {
  const unit = s.units[side][slot]
  unit.home = false
  const b = makeBody(unit, 0, 0, 0)
  Object.assign(b, { x, y, vx, vy, spin: 0 })
  s.bodies.push(b)
  return b
}

function run(s: MatchState, seconds: number, out?: AbilityEvent[]) {
  for (let n = 0; n < seconds / H; n++) step(s.bodies, s.plates, H, undefined, out)
}

test('Glutrempler: schubst ein stehendes Wesen weiter als ein normales Wesen', () => {
  const speeds = ['glutkralle', 'flammo'].map((id) => {
    const s = match([id, 'blubbo', 'pustel'], ['wellix', 'huschel', 'glimmi'])
    const target = stand(s, 1, 0, 300, 380)
    roll(s, 0, 0, 300, 460, 0, -300)
    const out: AbilityEvent[] = []
    run(s, 0.4, out)
    return { v: Math.hypot(target.vx, target.vy) + Math.abs(380 - target.y), fired: abilities(out) }
  })
  assert.ok(speeds[0].v > speeds[1].v * 1.3, `Glutkralle ${speeds[0].v} vs Flammo ${speeds[1].v}`)
  assert.deepEqual(speeds[0].fired, ['glutrempler'])
  assert.deepEqual(speeds[1].fired, [])
})

test('Flummi: prallt an der Bande mit mehr Tempo ab und meldet sich einmal', () => {
  const after = ['wellix', 'blubbo'].map((id) => {
    const s = match([id, 'flammo', 'pustel'], ['huschel', 'glimmi', 'strahlhorn'])
    const b = roll(s, 0, 0, 300, 200, 0, -400)
    const out: AbilityEvent[] = []
    run(s, 0.25, out)
    return { vy: b.vy, fired: abilities(out) }
  })
  assert.ok(after[0].vy > after[1].vy * 1.2, `Wellix ${after[0].vy} vs Blubbo ${after[1].vy}`)
  assert.deepEqual(after[0].fired, ['flummi'])
})

test('Superkurve: Drall hält länger und meldet sich beim Wurf mit Drall', () => {
  const s = match(['blattzahn', 'flammo', 'pustel'], ['huschel', 'glimmi', 'strahlhorn'])
  const curve = roll(s, 0, 0, 300, 700, 0, -400), plain = roll(s, 0, 1, 300, 700, 0, -400)
  curve.spin = plain.spin = 0.2
  for (let n = 0; n < 1 / H; n++) step([curve], s.plates, H)
  for (let n = 0; n < 1 / H; n++) step([plain], s.plates, H)
  assert.ok(Math.abs(curve.spin - 0.2 * ABILITY.superkurve.spinDecay) < 0.005, `Rest ${curve.spin}`)
  assert.ok(Math.abs(plain.spin - 0.2 * PHYSICS.spinDecay) < 0.005, `Rest ${plain.spin}`)
  const t = match(['blattzahn', 'flammo', 'pustel'], ['huschel', 'glimmi', 'strahlhorn'])
  assert.deepEqual(abilities(throwBall(t, { slot: 0, power: 0.5, angle: -Math.PI / 2, spin: 0.5 })), ['superkurve'])
  const u = match(['blattzahn', 'flammo', 'pustel'], ['huschel', 'glimmi', 'strahlhorn'])
  assert.deepEqual(abilities(throwBall(u, { slot: 0, power: 0.5, angle: -Math.PI / 2, spin: 0 })), [])
})

test('Wurzelfest: auf der Platte bombenfest, daneben schubsbar', () => {
  const s = match(['flammo', 'blubbo', 'pustel'], ['moosel', 'huschel', 'glimmi'])
  const plate = s.plates[2]
  const moosel = stand(s, 1, 0, plate.x, plate.y)
  roll(s, 0, 0, plate.x, plate.y + 90, 0, -350)
  const out: AbilityEvent[] = []
  run(s, 0.5, out)
  assert.deepEqual([moosel.x, moosel.y], [plate.x, plate.y])
  assert.deepEqual(abilities(out), ['wurzelfest'])

  const t = match(['flammo', 'blubbo', 'pustel'], ['moosel', 'huschel', 'glimmi'])
  const free = stand(t, 1, 0, 300, 360) // zwischen den Platten
  assert.equal(plateAt(t.plates, free.x, free.y), null)
  roll(t, 0, 0, 300, 450, 0, -350)
  run(t, 0.5)
  assert.ok(free.y < 355, `Moosel daneben wurde geschubst: y=${free.y}`)
})

test('Hopser: hüpft über die erste Kugel – die bleibt stehen', () => {
  const s = match(['pustel', 'flammo', 'blubbo'], ['huschel', 'glimmi', 'strahlhorn'])
  const target = stand(s, 1, 0, 300, 400)
  const pustel = roll(s, 0, 0, 300, 470, 0, -420)
  const out: AbilityEvent[] = []
  run(s, 0.5, out)
  assert.deepEqual([target.x, target.y], [300, 400])
  assert.ok(pustel.y < 380, `Pustel ist drüber: y=${pustel.y}`)
  assert.deepEqual(abilities(out), ['hopser'])
})

test('Schwapp: knapp neben der Platte schwappt es drauf, zu weit weg nicht', () => {
  const plate = (s: MatchState) => s.plates[2]
  for (const [gap, saved] of [[30, true], [ABILITY.schwapp.reach + 15, false]] as const) {
    const s = match(['blubbo', 'flammo', 'pustel'], ['huschel', 'glimmi', 'strahlhorn'])
    throwBall(s, { slot: 0, power: 0.1, angle: -Math.PI / 2, spin: 0 })
    const b = s.thrown as Body
    Object.assign(b, { x: plate(s).x + PLATE_SIZE.w / 2 + gap, y: plate(s).y, vx: 0, vy: 0 })
    const events = settle(s)
    assert.equal(s.phase === 'plopp', saved, `Abstand ${gap}`)
    assert.deepEqual(abilities(events), saved ? ['schwapp'] : [])
    if (saved) assert.equal(plateAt(s.plates, b.x, b.y), plate(s))
  }
})

test('Platztausch: tauscht mit dem nächsten Gegner auf einer Platte – Wurzelfest trotzt', () => {
  const s = match(['mondpfote', 'flammo', 'pustel'], ['huschel', 'glimmi', 'strahlhorn'])
  const plate = s.plates[2]
  const foe = stand(s, 1, 0, plate.x, plate.y)
  throwBall(s, { slot: 0, power: 0.1, angle: -Math.PI / 2, spin: 0 })
  const b = s.thrown as Body
  Object.assign(b, { x: plate.x + 20, y: plate.y + 68, vx: 0, vy: 0 })
  const events = settle(s)
  const swap = events.find((e): e is AbilityEvent => e.type === 'ability')
  assert.equal(swap?.ability, 'platztausch')
  assert.equal(swap?.target, foe.unit)
  assert.ok(foe.unit.home && !s.bodies.includes(foe))
  assert.deepEqual([b.x, b.y], [plate.x, plate.y])
  assert.equal(s.phase, 'plopp')

  const t = match(['mondpfote', 'flammo', 'pustel'], ['moosel', 'glimmi', 'strahlhorn'])
  const moosel = stand(t, 1, 0, t.plates[2].x, t.plates[2].y)
  throwBall(t, { slot: 0, power: 0.1, angle: -Math.PI / 2, spin: 0 })
  Object.assign(t.thrown as Body, { x: t.plates[2].x + 20, y: t.plates[2].y + 68, vx: 0, vy: 0 })
  const ev = settle(t)
  assert.deepEqual(abilities(ev), ['wurzelfest'])
  assert.ok(t.bodies.includes(moosel))
  assert.ok(ev.some((e) => e.type === 'miss'))
})

test('Böe: beim Plopp werden nahe Gegner weggepustet, Wurzelfest bleibt', () => {
  const s = match(['federsaus', 'flammo', 'pustel'], ['huschel', 'moosel', 'strahlhorn'])
  const plate = s.plates[2]
  const huschel = stand(s, 1, 0, plate.x + 55, plate.y)
  const moosel = stand(s, 1, 1, plate.x - 58, plate.y + 5)
  throwBall(s, { slot: 0, power: 0.1, angle: -Math.PI / 2, spin: 0 })
  Object.assign(s.thrown as Body, { x: plate.x, y: plate.y, vx: 0, vy: 0 })
  settle(s)
  const events = plopp(s, 0)
  assert.deepEqual(abilities(events), ['boee', 'wurzelfest'])
  assert.equal(s.phase, 'roll')
  rollOut(s)
  const after = settle(s)
  assert.ok(after.some((e) => e.type === 'pushedOut' && e.unit === huschel.unit), 'Huschel ist von der Platte gepustet')
  assert.ok(s.bodies.includes(moosel))
  assert.deepEqual([moosel.x, moosel.y], [plate.x - 58, plate.y + 5])
})

test('Kampf-Fähigkeiten: Mutflamme, Buh! und Leuchtkrone als Bonus-Zeilen', () => {
  // Flammo ploppt als Zweiter zu Huschel: + Mutflamme, − Buh!
  const s = match(['flammo', 'strahlhorn', 'pustel'], ['huschel', 'glimmi', 'wellix'])
  const p = s.plates[2]
  stand(s, 1, 0, p.x + 25, p.y)
  stand(s, 0, 1, s.plates[0].x, s.plates[0].y) // Strahlhorn auf Platte 0 → Leuchtkrone für Flammo
  stand(s, 0, 0, p.x - 25, p.y)
  const events = settle(s)
  const kinds = s.battle?.power[0].bonuses.map((b) => [b.kind, b.amount])
  assert.deepEqual(kinds, [['mutflamme', ABILITY.mutflamme], ['krone', ABILITY.leuchtkrone], ['buh', -ABILITY.buh]])
  assert.deepEqual(abilities(events).sort(), ['buh', 'leuchtkrone', 'mutflamme'])

  // Flammo als Erster: keine Mutflamme
  const t = match(['flammo', 'blubbo', 'pustel'], ['wellix', 'glimmi', 'strahlhorn'])
  stand(t, 0, 0, p.x - 25, p.y)
  stand(t, 1, 0, p.x + 25, p.y)
  settle(t)
  assert.ok(!t.battle?.power[0].bonuses.some((b) => b.kind === 'mutflamme'))
})
