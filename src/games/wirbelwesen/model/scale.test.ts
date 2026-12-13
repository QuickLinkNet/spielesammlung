import assert from 'node:assert/strict'
import test from 'node:test'
import { TIMING } from '../config/balance.ts'
import { newMatch } from './match.ts'
import { makeBody } from './physics.ts'
import { findBattle } from './rules.ts'
import { battleStepDelay, dropOrder, SCALE_TILT, sideBlocks, tiltOf, weightAt } from './scale.ts'
import type { Battle, Body, MatchState, Side } from './types.ts'

function stand(s: MatchState, side: Side, slot: number, x: number, y: number): Body {
  const unit = s.units[side][slot]
  unit.home = false
  const b = makeBody(unit, 0, 0, 0)
  Object.assign(b, { x, y, vx: 0, vy: 0, open: true, landed: ++s.landings })
  s.bodies.push(b)
  return b
}

/** Flammo (Feuer, müde, Super-Plopp, als Zweiter → Mutflamme) gegen Huschel (Buh!) auf einer Feuer-Platte. */
function bigBattle(): Battle {
  const s = newMatch(0, ['normal', 'normal'], [['flammo', 'strahlhorn', 'blubbo'], ['huschel', 'blattzahn', 'wellix']])
  const p = s.plates[2]
  p.kind = 'fire'
  stand(s, 1, 0, p.x, p.y)
  const f = stand(s, 0, 0, p.x + 5, p.y)
  f.plopp = 2
  f.unit.hp -= 1
  const b = findBattle(s)
  assert.ok(b)
  return b
}

function plainBattle(): Battle {
  const s = newMatch(0, ['normal', 'normal'], [['blubbo', 'strahlhorn', 'flammo'], ['wellix', 'blattzahn', 'huschel']])
  const p = s.plates[2]
  p.kind = 'light'
  stand(s, 0, 0, p.x, p.y)
  stand(s, 1, 0, p.x + 5, p.y)
  const b = findBattle(s)
  assert.ok(b)
  return b
}

test('Waage: Klötze je Seite summieren exakt zum powerOf-Wert', () => {
  for (const b of [bigBattle(), plainBattle()]) {
    for (const side of [0, 1] as const) {
      const sum = sideBlocks(b, side).reduce((t, k) => t + k.amount, 0)
      assert.equal(sum, b.power[side].value)
      assert.equal(weightAt(b, side, dropOrder(b).length), b.power[side].value)
    }
  }
})

test('Waage: müde steht von Anfang an (Luftballon), die übrigen Boni fallen in fester Reihenfolge', () => {
  const b = bigBattle()
  const mine = sideBlocks(b, 0)
  assert.deepEqual(mine.map((k) => [k.kind, k.early]), [
    ['base', true], ['tired', true], ['plate', false], ['star', false], ['mutflamme', false], ['buh', false],
  ])
  assert.ok(mine.find((k) => k.kind === 'tired')!.amount < 0)
  assert.ok(mine.find((k) => k.kind === 'buh')!.amount < 0)
  // Schritt 0 zeigt schon den Wert mit müde (nicht die nackte Grundkraft)
  assert.equal(weightAt(b, 0, 0), b.fighters[0].unit.creature.kraft - 30)
  // gleiche Eingabe → gleiche Reihenfolge, beide Seiten im Wechsel (links zuerst)
  assert.deepEqual(dropOrder(b), dropOrder(b))
  assert.equal(dropOrder(b)[0].side, 0)
})

test('Waage: neigt sich zur schwereren Seite, kippt am Ende ganz zum Sieger', () => {
  const b = bigBattle()
  const n = dropOrder(b).length
  const t = tiltOf(b, n)
  assert.equal(Math.sign(t), Math.sign(b.power[1].value - b.power[0].value) || 0)
  assert.ok(Math.abs(t) <= SCALE_TILT.sway)
  assert.equal(tiltOf(b, n, true), b.winner === 1 ? SCALE_TILT.tip : -SCALE_TILT.tip)
})

test('Waage: Schritt-Dauer wächst mit den Klötzen, gedeckelt', () => {
  const b = plainBattle(), big = bigBattle()
  big.step = 1
  b.step = 1
  assert.ok(battleStepDelay(big) > battleStepDelay(b))
  assert.ok(battleStepDelay(big) <= TIMING.battle.dropMax)
  big.step = 0
  assert.equal(battleStepDelay(big), TIMING.battle.intro)
})
