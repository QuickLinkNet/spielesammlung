// node --experimental-strip-types src/games/muster/model/tasks.test.ts
import assert from 'node:assert/strict'
import { MAX_ITEMS, makeTask } from './tasks.ts'
import type { PatternTask } from './tasks.ts'

for (const level of ['ab', 'abc', 'luecke', 'zahlen'] as const) {
  let previous: PatternTask | null = null
  for (let i = 0; i < 2000; i++) {
    const t: PatternTask = makeTask(level, previous)
    assert.equal(t.items[t.gap], null, `${level}: Lücke fehlt`)
    assert.equal(t.items.filter((x) => x === null).length, 1, `${level}: genau eine Lücke`)
    assert.ok(t.choices.includes(t.answer), `${level}: richtige Antwort fehlt`)
    assert.equal(new Set(t.choices).size, t.choices.length, `${level}: Antworten doppelt`)
    assert.ok(t.choices.length >= 3 && t.choices.length <= 4, `${level}: ${t.choices.length} Antworten`)
    assert.ok(t.items.length <= MAX_ITEMS, `${level}: Reihe zu lang (${t.items.length})`)
    assert.notEqual(t.items.join(), previous?.items.join(), `${level}: direkt wiederholt`)
    if (level === 'zahlen') {
      assert.ok(t.step !== null && t.choices.every((c) => typeof c === 'number' && c >= 0), 'Zahlen ≥ 0')
      assert.equal(t.answer, (t.items[t.gap - 1] as number) + t.step!, 'Zahlenreihe stimmt')
    } else {
      // Die Antwort muss eindeutig aus dem Baustein folgen: gleiches Element eine Baustein-Länge vorher/nachher.
      const ref = t.items[t.gap - t.unit] ?? t.items[t.gap + t.unit]
      assert.equal(ref, t.answer, `${level}: Antwort folgt nicht aus dem Muster`)
      assert.ok(t.gap >= t.unit, `${level}: vor der Lücke muss ein ganzer Baustein stehen`)
    }
    if (level !== 'luecke') assert.equal(t.gap, t.items.length - 1, `${level}: Lücke am Ende`)
    previous = t
  }
}
console.log('Muster-Meister: Aufgaben ok (4 Stufen × 2000)')
