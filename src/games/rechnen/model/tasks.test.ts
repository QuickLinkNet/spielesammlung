// node --experimental-strip-types src/games/rechnen/model/tasks.test.ts
import assert from 'node:assert/strict'
import { makeTask } from './tasks.ts'
import type { Task } from './tasks.ts'
import type { LevelId } from './levels.ts'

const RANGES: Record<LevelId, [number, number]> = {
  zaehlen: [1, 10],
  plus10: [2, 10],
  plusminus10: [1, 10],
  plusminus20: [1, 20],
  mal: [2, 100],
}

for (const [level, [min, max]] of Object.entries(RANGES) as [LevelId, [number, number]][]) {
  let previous: Task | null = null
  for (let i = 0; i < 2000; i++) {
    const t: Task = makeTask(level, previous)
    assert.ok(t.answer >= min && t.answer <= max, `${level}: Ergebnis ${t.answer} außerhalb ${min}–${max}`)
    assert.equal(t.choices.length, 4, `${level}: 4 Antworten`)
    assert.equal(new Set(t.choices).size, 4, `${level}: Antworten doppelt ${t.choices}`)
    assert.ok(t.choices.includes(t.answer), `${level}: richtige Antwort fehlt`)
    assert.ok(t.choices.every((c) => c >= 0), `${level}: negative Antwort`)
    assert.notEqual(t.question, previous?.question, `${level}: Aufgabe direkt wiederholt`)
    const v = t.visual
    if (v.kind === 'plus') assert.equal(v.a + v.b, t.answer)
    if (v.kind === 'minus') assert.equal(v.a - v.b, t.answer)
    if (v.kind === 'groups') assert.equal(v.groups * v.size, t.answer)
    if (v.kind === 'count') assert.equal(v.count, t.answer)
    previous = t
  }
}
console.log('Rechen-Rakete: Aufgaben ok (5 Stufen × 2000)')
