import assert from 'node:assert/strict'
import { nextLevel, progress } from './progression.ts'

const order = ['a', 'b', 'c'] as const
const stat = (solved: number, mistakes: number) => ({ userId: 1, solved, mistakes })

assert.equal(nextLevel(order, 'a', stat(10, 0), 10), 'b', 'fehlerfrei → Aufstieg')
assert.equal(nextLevel(order, 'a', stat(10, 1), 10), 'b', 'ein Fehler bei 10 → trotzdem Aufstieg')
assert.equal(nextLevel(order, 'a', stat(10, 3), 10), 'a', 'zu viele Fehler → bleibt')
assert.equal(nextLevel(order, 'a', stat(7, 0), 10), 'a', 'Ziel nicht annähernd erreicht → bleibt')
assert.equal(nextLevel(order, 'c', stat(10, 0), 10), 'c', 'höchste Stufe bleibt')
assert.equal(nextLevel(order, 'b', stat(3, 5), 10), 'a', 'mehr falsch als richtig → leichter')
assert.equal(nextLevel(order, 'b', stat(1, 2), 10), 'b', 'zu wenige Versuche für Abstieg')
assert.equal(nextLevel(order, 'a', stat(2, 8), 10), 'a', 'unterste Stufe bleibt')
assert.equal(nextLevel(order, 'x' as 'a', stat(10, 0), 10), 'x', 'unbekannte Stufe bleibt')

const res = progress(order, [{ userId: 1, level: 'a' }, { userId: 2, level: 'b' }],
  [{ userId: 1, solved: 5, mistakes: 0 }, { userId: 2, solved: 4, mistakes: 1 }], 5)
assert.deepEqual(res.levels, { 1: 'b', 2: 'b' })
assert.deepEqual(res.changes, [{ userId: 1, from: 'a', to: 'b', direction: 'up' }])
console.log('Stufe wächst mit: ok')
