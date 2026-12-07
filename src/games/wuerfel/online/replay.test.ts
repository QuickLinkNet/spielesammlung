import { test } from 'node:test'
import assert from 'node:assert/strict'
import { raceNote, shownPositions } from './replay.ts'
import type { RaceMove } from './types.ts'

const move: RaceMove = { player: 0, fig: 1, from: 3, to: 7, roll: 4, hits: [[1, 0]], again: false }

test('Hüpfen: Figur auf Zwischenfeld, Rausgeworfene noch auf dem Zielfeld', () => {
  const pos = [[0, 7], [0, 2]]
  assert.deepEqual(shownPositions(pos, { move, step: 2 }), [[0, 5], [7, 2]])
  assert.deepEqual(shownPositions(pos, null), pos)
})

test('Sätze für Werfer, Getroffene und Zuschauer', () => {
  const base = { phase: 'roll' as const, roll: 4, last: move, finished: false, seat: 1, names: ['Thea', 'Emil', 'Papa'] }
  assert.equal(raceNote({ ...base, mine: true, meSeat: 1 }), '💥 Thea wirft dich raus! Tippe auf den Würfel!')
  assert.equal(raceNote({ ...base, mine: false, meSeat: 0 }), '💥 Du wirfst Emil raus! Emil würfelt …')
  const star = { ...move, to: 10, hits: [], again: true }
  assert.equal(raceNote({ ...base, last: star, seat: 0, mine: false, meSeat: 2 }), '⭐ Stern – Thea darf nochmal!')
  assert.equal(raceNote({ ...base, phase: 'choose', mine: true, meSeat: 1 }), '4 – welche Figur soll laufen?')
  assert.equal(raceNote({ ...base, last: { ...move, hits: [] }, finished: true, seat: 0, mine: true, meSeat: 0 }), '🏆 Du bist im Ziel!')
})
