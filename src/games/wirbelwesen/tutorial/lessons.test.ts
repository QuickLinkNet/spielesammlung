import assert from 'node:assert/strict'
import { test } from 'node:test'
import { finaleStanding } from '../model/finale.ts'
import { newMatch, nextTurn, plopp, settle, throwBall } from '../model/match.ts'
import type { Battle, Body, MatchState, OverReason, Plate, Unit } from '../model/types.ts'
import { LESSONS, lessonById } from './lessons/index.ts'
import { NEAR_PLATE } from './lessons/platte.ts'
import { allDone, nextLesson, starsFrom, withStar } from './progress.ts'
import { TutorialRunner } from './runner.ts'
import { MY_PLATE, OWL_PLATE } from './lessons/finale.ts'
import { clearMine, placeDummies, practiceRules, practiceTeams, preparePractice } from './setup.ts'
import type { StepContext, TutorialEvent } from './types.ts'

const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length
const unit = { side: 0 } as Unit
const body = { unit } as Body
const plate = (id: number) => ({ id }) as Plate
const battle = (advantage: 0 | 1 | null) => ({ advantage }) as Battle
const GONG: OverReason = { kind: 'gong', battles: [0, 0], counted: [2, 1], tie: null }

/** Wurf mit Drall: so wie der Controller ihn meldet (state.throws hat ihn schon) – erst beim Abspielen. */
type Scripted = TutorialEvent | (() => TutorialEvent)
function throwWith(state: MatchState, spin: number, start: 0 | 1 | 2 = 0): () => TutorialEvent {
  return () => {
    state.throws.push({ slot: 0, power: 1, angle: 0, spin, start, kick: null, plopp: 0, mega: false })
    return { type: 'throw', side: 0, unit, start, spin }
  }
}
const play = (r: TutorialRunner, ctx: StepContext, events: Scripted[]) =>
  events.forEach((e) => r.handle(typeof e === 'function' ? e() : e, ctx))

/** Je Lektion: eine Folge echter Ereignisse, mit der ein Kind sie schafft (inkl. Umwegen). */
const SCRIPTS: Record<string, (s: MatchState) => Scripted[]> = {
  ziehen: (s) => [{ type: 'grab', side: 0 }, { type: 'putBack', side: 0, pulled: true }, { type: 'grab', side: 0 }, throwWith(s, 0), throwWith(s, 0)],
  zuruecklegen: (s) => [{ type: 'grab', side: 0 }, { type: 'putBack', side: 0, pulled: false }, { type: 'putBack', side: 0, pulled: true }, throwWith(s, 0)],
  drall: (s) => [
    { type: 'spinSet', side: 0, step: 3, spin: 0.5 }, throwWith(s, 0.5),
    { type: 'spinSet', side: 0, step: 4, spin: 1 }, { type: 'spinSet', side: 0, step: 0, spin: -1 }, throwWith(s, -1),
  ],
  platte: () => [{ type: 'miss', unit }, { type: 'battle', battle: battle(0) }, { type: 'plateWon', plate: plate(NEAR_PLATE), side: 0, exhausted: null, battle: battle(0) }],
  blitzstart: (s) => [
    { type: 'grab', side: 0 }, throwWith(s, 0), { type: 'grab', side: 0 }, { type: 'flash', side: 0 }, throwWith(s, 0, 1),
  ],
  'super-plopp': () => [
    { type: 'miss', unit }, { type: 'ring', side: 0 }, { type: 'plopp', body, grade: 0, plate: plate(2) },
    { type: 'ring', side: 0 }, { type: 'plopp', body, grade: 2, plate: plate(2) },
  ],
  elemente: () => [
    { type: 'select', side: 0, slot: 2, id: 'pustel' }, { type: 'select', side: 0, slot: 1, id: 'flammo' },
    { type: 'battle', battle: battle(0) }, { type: 'plateWon', plate: plate(NEAR_PLATE), side: 0, exhausted: null, battle: battle(0) },
  ],
  team: () => [
    { type: 'teamPick', id: 'flammo', team: ['flammo'] }, { type: 'teamPick', id: 'moosel', team: ['flammo', 'moosel'] },
    { type: 'teamPick', id: 'blubbo', team: ['flammo', 'moosel', 'blubbo'] },
    { type: 'leader', id: 'moosel', team: ['moosel', 'flammo', 'blubbo'] },
    { type: 'teamsReady', teams: [['moosel', 'flammo', 'blubbo'], ['glimmi', 'huschel', 'pustel']], leaders: ['earth', 'light'] },
  ],
  faehigkeiten: () => [
    { type: 'miss', unit },
    { type: 'ability', ability: 'superkurve', side: 0, unit, x: 0, y: 0 },
    { type: 'ability', ability: 'boee', side: 0, unit, x: 0, y: 0 },
    { type: 'pushedOut', unit }, { type: 'turn', side: 1, left: null },
  ],
  finale: () => [
    { type: 'miss', unit }, { type: 'over', winner: 1, reason: GONG }, { type: 'over', winner: 0, reason: GONG },
    { type: 'count', plate: plate(MY_PLATE), side: 0, total: [1, 0] },
    { type: 'finaleDone', winner: 0, reason: GONG },
  ],
}

test('10 Lektionen, eindeutige ids, kurze Sätze, jede hat ein Skript', () => {
  assert.equal(LESSONS.length, 10)
  assert.equal(new Set(LESSONS.map((l) => l.id)).size, 10)
  assert.equal(LESSONS[8].id, 'faehigkeiten')
  assert.equal(LESSONS[9].id, 'finale')
  for (const l of LESSONS) {
    assert.ok(SCRIPTS[l.id], `Skript fehlt: ${l.id}`)
    for (const st of l.schritte) {
      assert.ok(words(st.sagen) <= 8, `zu lang: „${st.sagen}“`)
      assert.ok(st.tipp.length > 0)
    }
  }
})

for (const lesson of LESSONS) {
  test(`Lektion „${lesson.titel}“ ist mit echten Ereignissen schaffbar`, () => {
    const state = newMatch(0, ['leicht', 'leicht'])
    const ctx: StepContext = { state, team: null }
    const r = new TutorialRunner(lesson)
    play(r, ctx, SCRIPTS[lesson.id](state))
    assert.equal(r.done, true, `hängt bei Schritt ${r.index + 1}: ${r.step.sagen}`)
  })
}

test('Drall: zweiter Wurf mit gleicher Kurve zählt nicht', () => {
  const lesson = lessonById('drall')!
  const state = newMatch(0, ['leicht', 'leicht'])
  const r = new TutorialRunner(lesson)
  const ctx = { state, team: null }
  play(r, ctx, [{ type: 'spinSet', side: 0, step: 3, spin: 0.5 }, throwWith(state, 0.5), { type: 'spinSet', side: 0, step: 4, spin: 1 }])
  assert.equal(r.index, 2)
})

test('Übungs-Gegner stehen auf ihrer Platte und kommen zurück', () => {
  const setup = lessonById('elemente')!.setup
  assert.ok(setup.scene === 'arena')
  const teams = practiceTeams(setup)
  assert.deepEqual(teams[0], ['blubbo', 'flammo', 'pustel'])
  assert.equal(teams[1][0], 'moosel')
  assert.equal(new Set([...teams[0], ...teams[1]]).size, 6)
  const s = newMatch(0, ['leicht', 'leicht'], teams)
  assert.equal(placeDummies(s, setup.gegner), true)
  const moosel = s.bodies[0]
  assert.equal(moosel.open, true)
  assert.deepEqual([moosel.x, moosel.y], [s.plates[NEAR_PLATE].x, s.plates[NEAR_PLATE].y])
  assert.equal(placeDummies(s, setup.gegner), false)
  s.bodies.length = 0
  moosel.unit.home = true
  s.plates[NEAR_PLATE].wonBy = 1
  s.score[1] = 1
  assert.equal(placeDummies(s, setup.gegner), true)
  assert.equal(s.plates[NEAR_PLATE].wonBy, null)
  assert.equal(s.score[1], 0)
})

test('Sterne: speichern, nächste Lektion, alle geschafft', () => {
  const order = LESSONS.map((l) => l.id)
  assert.deepEqual(starsFrom('["drall","quatsch","ziehen"]', order), ['ziehen', 'drall'])
  assert.deepEqual(starsFrom('kaputt', order), [])
  // alte Lektion „Erobern“ gibt es nicht mehr: ihr Stern fällt weg, „Boccia-Finale“ ist die neue Station 10 (der Sticker bleibt im Album)
  assert.deepEqual(starsFrom('["erobern","ziehen"]', order), ['ziehen'])
  let stars = withStar([], 'ziehen')
  assert.deepEqual(withStar(stars, 'ziehen'), ['ziehen'])
  assert.equal(nextLesson(order, stars), 'zuruecklegen')
  for (const id of order) stars = withStar(stars, id)
  assert.equal(nextLesson(order, stars), null)
  assert.equal(allDone(order, stars), true)
})

test('Übung: eigene Kugeln gehen vor dem nächsten Zug zurück in die Hand', () => {
  const s = newMatch(0, ['leicht', 'leicht'])
  placeDummies(s, [{ id: 'glutkralle', platte: 2 }])
  const mine = s.units[0][0]
  mine.home = false
  s.bodies.push({ ...s.bodies[0], unit: mine })
  clearMine(s)
  assert.equal(mine.home, true)
  assert.deepEqual(s.bodies.map((b) => b.unit.side), [1])
})

test('Fähigkeiten-Lektion: Federsaus auf Huschels Platte löst die Böe wirklich aus', () => {
  const setup = lessonById('faehigkeiten')!.setup
  assert.ok(setup.scene === 'arena')
  const s = newMatch(0, ['leicht', 'leicht'], practiceTeams(setup))
  placeDummies(s, setup.gegner)
  const target = s.plates[NEAR_PLATE]
  throwBall(s, { slot: 0, power: 0.1, angle: -Math.PI / 2, spin: 0 })
  Object.assign(s.thrown as Body, { x: target.x - 40, y: target.y + 20, vx: 0, vy: 0 })
  settle(s)
  const events = plopp(s, 0)
  const r = new TutorialRunner(lessonById('faehigkeiten')!)
  events.forEach((e) => r.handle(e, { state: s, team: null }))
  assert.equal(r.index, 1, 'Böe zählt als geschafft')
})

test('Boccia-Finale-Lektion: 1 : 1, dein letzter Wurf auf eine freie Platte → Gong → 2 : 1 gewonnen', () => {
  const lesson = lessonById('finale')!
  const setup = lesson.setup
  assert.ok(setup.scene === 'arena' && setup.finale)
  const s = newMatch(0, ['leicht', 'leicht'], practiceTeams(setup), practiceRules(setup))
  preparePractice(s, setup)
  assert.deepEqual(s.throwsLeft, [1, 0])
  assert.deepEqual(finaleStanding(s), [1, 1], 'Blubbo und Huschel leuchten')
  assert.ok(s.units[0][s.selected[0]].home, 'gewähltes Wesen ist in der Hand')
  assert.equal(s.plates[MY_PLATE].id !== s.plates[OWL_PLATE].id, true)
  const r = new TutorialRunner(lesson)
  const ctx = { state: s, team: null }
  throwBall(s, { slot: s.selected[0], power: 0.1, angle: -Math.PI / 2, spin: 0 })
  Object.assign(s.thrown as Body, { x: s.plates[NEAR_PLATE].x, y: s.plates[NEAR_PLATE].y, vx: 0, vy: 0 })
  const events = [...settle(s), ...plopp(s, 0)]
  const over = events.at(-1)
  assert.ok(over?.type === 'over' && over.winner === 0)
  assert.deepEqual(over.reason, { kind: 'gong', battles: [0, 0], counted: [2, 1], tie: null })
  events.forEach((e) => r.handle(e, ctx))
  assert.equal(r.index, 1, 'Gong – jetzt wird gezählt')
  r.handle({ type: 'finaleDone', winner: 0, reason: over.reason }, ctx)
  assert.equal(r.done, true)
})

test('Boccia-Finale-Lektion: daneben → 1 : 1, Eule gewinnt (hat nicht angefangen) – zählt als Fehlversuch', () => {
  const lesson = lessonById('finale')!
  assert.ok(lesson.setup.scene === 'arena')
  const s = newMatch(0, ['leicht', 'leicht'], practiceTeams(lesson.setup), practiceRules(lesson.setup))
  preparePractice(s, lesson.setup)
  const r = new TutorialRunner(lesson)
  throwBall(s, { slot: s.selected[0], power: 0.1, angle: -Math.PI / 2, spin: 0 })
  Object.assign(s.thrown as Body, { x: 40, y: 700, vx: 0, vy: 0 })
  const events = settle(s)
  const over = events.at(-1)
  assert.ok(over?.type === 'over' && over.winner === 1 && over.reason.kind === 'gong' && over.reason.tie === 'start')
  events.forEach((e) => r.handle(e, { state: s, team: null }))
  assert.equal(r.index, 0)
  assert.ok(r.fails >= 2)
})

test('Übungswiese ohne Wurf-Zähler: allein auf der Platte bleibt einfach stehen, kein Gong', () => {
  const s = newMatch(0, ['leicht', 'leicht'], undefined, { throwLimit: false })
  throwBall(s, { slot: 0, power: 0.1, angle: -Math.PI / 2, spin: 0 })
  Object.assign(s.thrown as Body, { x: s.plates[NEAR_PLATE].x, y: s.plates[NEAR_PLATE].y, vx: 0, vy: 0 })
  settle(s); plopp(s, 0)
  nextTurn(s)
  assert.equal(s.plates[NEAR_PLATE].wonBy, null)
  assert.equal(s.score[0], 0)
  assert.notEqual(s.phase, 'over')
})
