// node --experimental-strip-types src/games/buchstaben/model/tasks.test.ts
import assert from 'node:assert/strict'
import { MAX_BUILD_LENGTH, makeTask } from './tasks.ts'
import type { ZooTask } from './tasks.ts'
import { WORDS } from './words.ts'

assert.equal(new Set(WORDS.map((w) => w.word)).size, WORDS.length, 'Wörter doppelt')
assert.ok(WORDS.every((w) => /^[A-ZÄÖÜ]+$/.test(w.word)), 'nur Großbuchstaben')

for (const level of ['anlaut', 'fehlt', 'bauen'] as const) {
  let previous: ZooTask | null = null
  for (let i = 0; i < 2000; i++) {
    const t: ZooTask = makeTask(level, previous)
    assert.notEqual(t.word.word, previous?.word.word, `${level}: Wort direkt wiederholt`)
    if (t.kind === 'choice') {
      assert.equal(t.answer, t.word.word[t.gap], `${level}: Antwort passt nicht zur Lücke`)
      assert.equal(t.choices.length, 4)
      assert.equal(new Set(t.choices).size, 4, `${level}: Antworten doppelt`)
      assert.ok(t.choices.includes(t.answer))
      if (level === 'anlaut') {
        assert.equal(t.gap, 0)
        assert.ok(t.word.clearStart, `${level}: ${t.word.word} hat keinen klaren Anlaut`)
      } else {
        assert.ok(t.gap >= 1 && t.gap < t.word.word.length, `${level}: Lücke ${t.gap}`)
      }
    } else {
      assert.equal(level, 'bauen')
      assert.ok(t.word.word.length <= MAX_BUILD_LENGTH)
      assert.deepEqual([...t.tiles].sort(), t.word.word.split('').sort(), 'Kacheln = Buchstaben des Worts')
      assert.notEqual(t.tiles.join(''), t.word.word, 'Kacheln schon richtig sortiert')
    }
    previous = t
  }
}
console.log('Buchstaben-Zoo: Aufgaben ok (3 Stufen × 2000)')
