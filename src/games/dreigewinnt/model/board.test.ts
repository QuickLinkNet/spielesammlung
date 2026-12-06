import { test } from 'node:test'
import assert from 'node:assert/strict'
import { botMove, emptyBoard, isFull, winnerOf, winningMove } from './board.ts'
import type { Board } from './board.ts'

const b = (s: string): Board => [...s].map((c) => (c === 'x' ? 0 : c === 'o' ? 1 : null))

test('erkennt Reihe, Spalte, Diagonale', () => {
  assert.deepEqual(winnerOf(b('xxx......'))?.line, [0, 1, 2])
  assert.equal(winnerOf(b('o..o..o..'))?.player, 1)
  assert.deepEqual(winnerOf(b('..x.x.x..'))?.line, [2, 4, 6])
  assert.equal(winnerOf(b('xo.ox....')), null)
})

test('volles Brett ohne Sieger = unentschieden', () => {
  const draw = b('xoxxoooxx')
  assert.equal(winnerOf(draw), null)
  assert.ok(isFull(draw))
})

test('Eule gewinnt sofort, wenn sie kann (auch leicht)', () => {
  assert.equal(winningMove(b('oo.xx....'), 1), 2)
  assert.equal(botMove(b('oo.xx....'), 1, 'leicht', () => 0.9), 2)
})

test('schlaue Eule blockt immer und nimmt die Mitte', () => {
  assert.equal(botMove(b('xx.......'), 1, 'schlau'), 2)
  assert.equal(botMove(b('x........'), 1, 'schlau'), 4)
})

test('Eule zieht nur auf freie Felder', () => {
  const board = b('xoxoxo...')
  for (let i = 0; i < 20; i++) assert.equal(board[botMove(board, 1, 'leicht')], null)
  assert.equal(emptyBoard().length, 9)
})
