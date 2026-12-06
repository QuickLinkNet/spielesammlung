import { test } from 'node:test'
import assert from 'node:assert/strict'
import { GOAL, STARS, applyMove, botChoice, cellOf, movable, startPositions } from './race.ts'

test('Schlangenlinie: zweite Reihe läuft zurück', () => {
  assert.deepEqual(cellOf(0), { row: 0, col: 0 })
  assert.deepEqual(cellOf(5), { row: 0, col: 5 })
  assert.deepEqual(cellOf(6), { row: 1, col: 5 })
  assert.deepEqual(cellOf(11), { row: 1, col: 0 })
})

test('Rauswerfen schickt zum Start, Start ist sicher', () => {
  const pos = [[3, 0], [5, 0]]
  const res = applyMove(pos, 0, 0, 2)
  assert.deepEqual(res.hits, [[1, 0]])
  assert.deepEqual(res.pos[1], [0, 0])
  assert.deepEqual(applyMove(startPositions(2, 1), 0, 0, 1).hits, [])
})

test('Stern und 6 = nochmal, Ziel ohne genaue Zahl, Sieg mit allen Figuren', () => {
  assert.ok(applyMove([[STARS[0] - 2], [0]], 0, 0, 2).again)
  assert.ok(applyMove([[1], [0]], 0, 0, 6).again)
  const end = applyMove([[GOAL - 2, GOAL], [0, 0]], 0, 0, 5)
  assert.equal(end.pos[0][0], GOAL)
  assert.ok(end.won)
  assert.ok(!end.again)
})

test('Figuren auf demselben Feld zählen als eine Wahl, fertige gar nicht', () => {
  assert.deepEqual(movable([[0, 0]], 0), [0])
  assert.deepEqual(movable([[GOAL, 4]], 0), [1])
})

test('schlaue Eule wirft lieber raus', () => {
  const pos = [[2, 9], [12, 0]]
  assert.equal(botChoice(pos, 0, 3, 'schlau'), 1)
})
