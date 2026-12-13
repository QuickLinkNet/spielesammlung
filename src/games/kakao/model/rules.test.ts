import { test } from 'node:test'
import assert from 'node:assert/strict'
import { COPIES, KATERS } from '../config/deck.ts'
import type { Card } from '../config/deck.ts'
import { wantsMore } from './bot.ts'
import { ALL, bank, draw, fullDeck, missing, newGame, newInBowl } from './rules.ts'
import type { KakaoState } from './rules.ts'
import { mulberry, simulate } from './sim.ts'

const rng = mulberry(3)
/** Stapel so legen, dass die Karten in dieser Reihenfolge gezogen werden. */
const withStack = (s: KakaoState, cards: Card[]): KakaoState => ({ ...s, stack: [...cards].reverse() })

test('Kartenmix: 5 Zutaten je COPIES, Kater ¼–⅓', () => {
  const deck = fullDeck()
  assert.equal(deck.length, ALL.length * COPIES + KATERS)
  const share = KATERS / deck.length
  assert.ok(share >= 0.25 && share <= 0.34, `Kater-Anteil ${share}`)
})

test('Ziehen + Kessel: Neues bleibt, Doppelte gehen ab', () => {
  let s = withStack(newGame(2, rng), ['milch', 'milch', 'kakao'])
  s = draw(s, rng)
  assert.equal(s.last?.kind, 'neu')
  s = draw(s, rng)
  assert.equal(s.last?.kind, 'doppelt')
  s = draw(s, rng)
  assert.deepEqual(newInBowl(s), ['milch', 'kakao'])
  s = bank(s)
  assert.deepEqual(s.kettles[0], ['milch', 'kakao'])
  assert.equal(s.turn, 1)
  assert.equal(s.discard.length, 3)
  assert.deepEqual(s.last?.added, ['milch', 'kakao'])
})

test('Kleckskater: Schüssel weg, Kessel bleibt, Zug vorbei', () => {
  let s = { ...newGame(2, rng), kettles: [['zucker'], []] } as KakaoState
  s = withStack(s, ['milch', 'zucker', 'kater'])
  s = draw(draw(draw(s, rng), rng), rng)
  assert.equal(s.last?.kind, 'kater')
  assert.deepEqual(s.last?.lost, ['milch', 'zucker'])
  assert.deepEqual(s.kettles[0], ['zucker'])
  assert.deepEqual(s.bowl, [])
  assert.equal(s.turn, 1)
  assert.deepEqual(s.discard, ['milch', 'zucker', 'kater'])
})

test('alle 5 beisammen = sofort gewonnen', () => {
  let s = { ...newGame(3, rng), kettles: [['milch', 'zucker', 'kakao'], [], []] } as KakaoState
  s = withStack(s, ['vanille', 'nuss', 'kater'])
  s = draw(s, rng)
  assert.equal(s.winner, null)
  assert.deepEqual(missing(s), ['nuss'])
  s = draw(s, rng)
  assert.equal(s.winner, 0)
  assert.equal(s.last?.kind, 'sieg')
  assert.deepEqual(s.kettles[0], ALL)
  assert.equal(draw(s, rng), s)
})

test('leerer Stapel: Ablage wird gemischt', () => {
  const s = { ...newGame(2, rng), stack: [], discard: ['kakao', 'kater'] as Card[] }
  const next = draw(s, rng)
  assert.equal(next.last?.shuffled, true)
  assert.equal(next.stack.length + next.discard.length + next.bowl.length, 2)
})

test('Eulen: mit leerer Schüssel immer ziehen; schlau stoppt bei viel Risiko', () => {
  const s = newGame(2, rng)
  for (const lvl of ['kueken', 'leicht', 'schlau'] as const) assert.ok(wantsMore(s, lvl, rng))
  const risky = { ...s, bowl: ['milch', 'zucker', 'kakao', 'vanille'] as Card[], stack: ['nuss', 'kater', 'kater', 'kater'] as Card[] }
  assert.equal(wantsMore(risky, 'schlau', rng), false)
})

test('Simulation: Partie kurz genug, Kinder haben gegen leichte Eulen eine echte Chance', () => {
  const kid = { stopAfter: 2 }
  const easy = simulate([kid, 'kueken'], 1500, 5)
  assert.ok(easy.winRate[0] > 0.52, `Kind vs Küken ${easy.winRate[0]}`)
  assert.ok(easy.avgTurns > 8 && easy.avgTurns < 16, `Züge ${easy.avgTurns}`)
  assert.ok(easy.catPerDraw > 0.25 && easy.catPerDraw < 0.36)
  const smart = simulate(['kueken', 'schlau'], 1500, 6)
  assert.ok(smart.winRate[1] > smart.winRate[0], 'schlaue Eule schlägt das Küken öfter')
})
