import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ALL_STICKERS, PAGES, PRACTICE_STICKER, findSticker } from './catalog.ts'
import { awardStickers, pickSticker } from './award.ts'

test('Katalog: eindeutige, gültige IDs', () => {
  const ids = ALL_STICKERS.map((s) => s.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const id of ids) assert.match(id, /^[a-z0-9-]{1,30}$/)
  assert.equal(PAGES.filter((p) => p.gameId).length, 12)
})

test('normale Runde: genau ein normaler Sticker von der Spiel-Seite', () => {
  const gifts = awardStickers('rechnen', [{ userId: 1, perfect: false, levelUp: false }], {})
  assert.equal(gifts[1].length, 1)
  assert.equal(findSticker(gifts[1][0])?.rarity, 'normal')
  assert.ok(gifts[1][0].startsWith('rakete-'))
})

test('perfekt + Level-Up: zusätzlich selten und Glitzer', () => {
  const gifts = awardStickers('buchstaben', [{ userId: 2, perfect: true, levelUp: true }], {})
  assert.deepEqual(gifts[2].map((id) => findSticker(id)?.rarity), ['normal', 'selten', 'glitzer'])
})

test('fehlende Sticker kommen zuerst, danach Doppelte', () => {
  const pool = PAGES[0].stickers.filter((s) => s.rarity === 'normal')
  const owned = Object.fromEntries(pool.slice(1).map((s) => [s.id, 1]))
  assert.equal(pickSticker(pool, owned, () => 0.99)?.id, pool[0].id)
  const all = Object.fromEntries(pool.map((s) => [s.id, 1]))
  assert.ok(pool.includes(pickSticker(pool, all, () => 0.5)!))
})

test('jeder Spieler bekommt eigene Sticker, unbekanntes Spiel nichts', () => {
  const gifts = awardStickers('muster', [{ userId: 1, perfect: false, levelUp: false }, { userId: 2, perfect: false, levelUp: false }], {})
  assert.deepEqual(Object.keys(gifts), ['1', '2'])
  assert.deepEqual(awardStickers('gibtsnicht', [{ userId: 1, perfect: true, levelUp: true }], {}), {})
})

test('Übungs-Meister kommt nie aus einer normalen Wirbelwesen-Runde', () => {
  for (let k = 0; k < 200; k++) {
    const gifts = awardStickers('wirbelwesen', [{ userId: 1, perfect: true, levelUp: true }], {}, () => k / 200)
    assert.ok(!gifts[1].includes(PRACTICE_STICKER.id))
  }
  assert.equal(findSticker(PRACTICE_STICKER.id)?.name, 'Übungs-Meister')
})
