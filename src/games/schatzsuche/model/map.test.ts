import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SIZE, TREASURES, botShot, coord, neighbors, randomTreasures, shoot } from './map.ts'

test('Koordinaten wie auf der Schatzkarte', () => {
  assert.equal(coord(0), 'A1')
  assert.equal(coord(4), 'E1')
  assert.equal(coord(7), 'C2')
  assert.equal(coord(SIZE * SIZE - 1), 'E5')
})

test('Nachbarn: Ecke 3, Rand 5, Mitte 8', () => {
  assert.equal(neighbors(0).length, 3)
  assert.equal(neighbors(2).length, 5)
  assert.equal(neighbors(12).length, 8)
})

test('Treffer und Detektor-Zahl', () => {
  const t = [0, 1, 6, 24]
  assert.deepEqual(shoot(t, 1), { cell: 1, hit: true, near: 0 })
  assert.equal(shoot(t, 5).near, 3)
  assert.equal(shoot(t, 18).near, 1)
})

test('zufällige Schätze: richtige Anzahl, keine doppelt', () => {
  const t = randomTreasures()
  assert.equal(new Set(t).size, TREASURES)
})

test('schlaue Eule meidet Nachbarn einer 0 und zielt nie doppelt', () => {
  const shots = [shoot([24, 23, 22, 21], 0)]
  assert.equal(shots[0].near, 0)
  for (let i = 0; i < 10; i++) {
    const c = botShot(shots, 'schlau')
    assert.ok(![0, 1, 5, 6].includes(c))
  }
})
