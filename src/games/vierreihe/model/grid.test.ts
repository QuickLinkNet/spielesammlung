import { test } from 'node:test'
import assert from 'node:assert/strict'
import { COLS, botMove, drop, dropRow, emptyGrid, isFull, winnerOf } from './grid.ts'
import type { Grid } from './grid.ts'

const play = (cols: number[]): Grid => cols.reduce((g, c, i) => drop(g, c, (i % 2) as 0 | 1)!.grid, emptyGrid())

test('Chips fallen nach unten und stapeln sich', () => {
  const g = play([3, 3])
  assert.equal(dropRow(g, 3), 3)
  assert.equal(g[5 * COLS + 3], 0)
  assert.equal(g[4 * COLS + 3], 1)
})

test('volle Spalte nimmt nichts mehr an', () => {
  const g = play([0, 0, 0, 0, 0, 0])
  assert.equal(drop(g, 0, 0), null)
})

test('Sieg waagerecht, senkrecht, schräg', () => {
  assert.equal(winnerOf(play([0, 0, 1, 1, 2, 2, 3]))?.player, 0)
  assert.equal(winnerOf(play([0, 1, 0, 1, 0, 1, 0]))?.player, 0)
  assert.equal(winnerOf(play([0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3]))?.player, 0)
  assert.equal(winnerOf(play([0, 1, 2])), null)
})

test('Eule gewinnt sofort und die schlaue blockt', () => {
  assert.equal(botMove(play([0, 6, 1, 6, 2]), 1, 'schlau'), 3)
  assert.equal(botMove(play([0, 6, 1, 6, 2, 6]), 0, 'leicht', () => 0.99), 3)
})

test('volles Brett erkannt', () => {
  assert.ok(!isFull(emptyGrid()))
  assert.ok(isFull(Array(42).fill(0)))
})
