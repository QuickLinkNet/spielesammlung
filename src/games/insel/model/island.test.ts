import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CREATURES, needWords } from './catalog.ts'
import { applyTool, placeAt, sanitize, SIZE, startIsland } from './island.ts'
import { arrivals, homeTile, nextWish, residents, walkable } from './residents.ts'

test('Werkzeuge sind freundlich', () => {
  assert.deepEqual(applyTool({ g: 'wasser', i: null }, 'baum'), { g: 'gras', i: 'baum' })
  assert.deepEqual(applyTool({ g: 'gras', i: 'baum' }, 'wasser'), { g: 'wasser', i: null })
  assert.deepEqual(applyTool({ g: 'sand', i: 'blume' }, 'gras'), { g: 'gras', i: 'blume' })
  assert.deepEqual(applyTool({ g: 'sand', i: 'blume' }, 'schaufel'), { g: 'sand', i: null })
  assert.deepEqual(applyTool({ g: 'sand', i: null }, 'schaufel'), { g: 'gras', i: null })
})

test('placeAt ändert nur bei echter Änderung', () => {
  const tiles = startIsland()
  assert.equal(placeAt(tiles, 0, 'gras'), tiles)
  const next = placeAt(tiles, 0, 'moehre')
  assert.notEqual(next, tiles)
  assert.equal(next[0].i, 'moehre')
  assert.equal(placeAt(tiles, 999, 'baum'), tiles)
})

test('Startinsel: der Hase wünscht sich Möhren, eine Möhre holt ihn', () => {
  const tiles = startIsland()
  assert.equal(nextWish(tiles)?.id, 'hase')
  assert.deepEqual(residents(tiles), [])
  const after = placeAt(tiles, 0, 'moehre')
  assert.deepEqual(arrivals(residents(tiles), residents(after)), ['hase'])
  assert.equal(nextWish(after)?.id, 'biene')
})

test('Einhorn braucht zehn verschiedene Sorten', () => {
  let tiles = startIsland()
  const tools = ['moehre', 'pilz', 'haus', 'laterne', 'stein', 'sand'] as const
  tools.forEach((tool, k) => { tiles = placeAt(tiles, 8 + k, tool) })
  assert.ok(residents(tiles).includes('einhorn'))
})

test('Lieblingsfeld passt zum Lebensraum', () => {
  let tiles = startIsland()
  for (let k = 0; k < 3; k++) tiles = placeAt(tiles, 16 + k, 'wasser')
  const ente = CREATURES.find((c) => c.id === 'ente')!
  assert.equal(tiles[homeTile(ente, tiles)].g, 'wasser')
  const hase = CREATURES.find((c) => c.id === 'hase')!
  assert.ok(walkable(tiles, homeTile(hase, tiles)))
})

test('kaputte Daten werden zu Wiese', () => {
  const tiles = sanitize([{ g: 'lava', i: 'baum' }, { g: 'wasser', i: 'haus' }, null])
  assert.equal(tiles.length, SIZE * SIZE)
  assert.deepEqual(tiles[0], { g: 'gras', i: 'baum' })
  assert.deepEqual(tiles[1], { g: 'wasser', i: null })
  assert.deepEqual(tiles[2], { g: 'gras', i: null })
})

test('Vorlese-Texte', () => {
  assert.equal(needWords({ what: 'blume', n: 3 }), 'drei Blumen')
  assert.equal(needWords({ what: 'moehre', n: 1 }), 'ein Möhrenbeet')
  assert.equal(needWords({ what: 'laterne', n: 1 }), 'eine Laterne')
})
