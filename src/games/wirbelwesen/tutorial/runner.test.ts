import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TIP_AFTER_IDLE, TutorialRunner } from './runner.ts'
import type { RunnerSignal } from './runner.ts'
import type { Lesson, StepContext, TutorialEvent } from './types.ts'

const ctx: StepContext = { state: null, team: null }
const lesson: Lesson = {
  id: 'probe', titel: 'Probe', icon: '🧪', intro: 'Hallo', lob: 'Super', setup: { scene: 'arena' },
  schritte: [
    { sagen: 'Greif zu', bis: (e) => e.type === 'grab', tipp: 'Finger aufs Feld' },
    {
      sagen: 'Loslassen', bis: (e) => e.type === 'throw' && e.start > 0, tipp: 'Beim Blitz loslassen',
      fehler: (e) => e.type === 'throw', zurueck: (e) => e.type === 'putBack',
    },
  ],
}
const grab: TutorialEvent = { type: 'grab', side: 0 }
const putBack: TutorialEvent = { type: 'putBack', side: 0, pulled: true }
const thrown = (start: 0 | 1 | 2): TutorialEvent =>
  ({ type: 'throw', side: 0, start, spin: 0, unit: null as never })

function record(r: TutorialRunner): RunnerSignal[] {
  const out: RunnerSignal[] = []
  r.on((s) => out.push(s))
  return out
}

test('weiter nur mit dem echten Ereignis, am Ende done', () => {
  const r = new TutorialRunner(lesson)
  const log = record(r)
  r.begin()
  assert.equal(r.handle({ type: 'flash', side: 0 }, ctx), false)
  assert.equal(r.index, 0)
  assert.equal(r.handle(grab, ctx), true)
  assert.equal(r.index, 1)
  r.handle(thrown(2), ctx)
  assert.equal(r.done, true)
  assert.equal(r.progress, 1)
  assert.deepEqual(log.map((s) => s.type), ['step', 'step', 'done'])
})

test('nach 2 Fehlversuchen kommt der Tipp, genau einmal', () => {
  const r = new TutorialRunner(lesson)
  const log = record(r)
  r.handle(grab, ctx)
  r.handle(thrown(0), ctx)
  assert.equal(log.filter((s) => s.type === 'tip').length, 0)
  r.handle(thrown(0), ctx)
  const tips = log.filter((s) => s.type === 'tip')
  assert.equal(tips.length, 1)
  assert.equal(tips[0].type === 'tip' && tips[0].text, 'Beim Blitz loslassen')
  assert.equal(r.done, false)
})

test('Pause von ~8 s → Tipp; Aktivität setzt die Uhr zurück', () => {
  const r = new TutorialRunner(lesson, 0)
  const log = record(r)
  r.begin(0)
  r.tick(TIP_AFTER_IDLE - 1)
  r.touch(5000)
  r.tick(TIP_AFTER_IDLE + 1)
  assert.equal(log.filter((s) => s.type === 'tip').length, 0)
  r.tick(5000 + TIP_AFTER_IDLE)
  r.tick(5000 + TIP_AFTER_IDLE * 3)
  assert.equal(log.filter((s) => s.type === 'tip').length, 1)
})

test('zurück: Wesen zurückgelegt → wieder greifen, zweites Mal mit Tipp', () => {
  const r = new TutorialRunner(lesson)
  const log = record(r)
  r.handle(grab, ctx)
  r.handle(putBack, ctx)
  assert.equal(r.index, 0)
  r.handle(grab, ctx)
  r.handle(putBack, ctx)
  assert.equal(r.index, 0)
  assert.equal(log.filter((s) => s.type === 'tip').length, 1)
  r.handle(grab, ctx)
  r.handle(thrown(1), ctx)
  assert.equal(r.done, true)
})

test('nach done passiert nichts mehr', () => {
  const r = new TutorialRunner(lesson)
  r.handle(grab, ctx)
  r.handle(thrown(1), ctx)
  assert.equal(r.handle(grab, ctx), false)
  assert.throws(() => new TutorialRunner({ ...lesson, schritte: [] }))
})
