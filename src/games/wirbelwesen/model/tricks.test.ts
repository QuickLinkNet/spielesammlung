import assert from 'node:assert/strict'
import test from 'node:test'
import { SPIN_START, SPIN_STEPS, TRICKS, TRICK_LEVELS } from '../config/tricks.ts'
import { pickWeighted, seeded } from './seed.ts'
import { isClose } from './slowmo.ts'
import { newMatch } from './match.ts'
import { makeBody } from './physics.ts'
import { clampStep, nearestStep, owlPloppTap, owlStartHold, ploppDeadline, ploppGrade, spinOf, startGrade, startRing } from './tricks.ts'
import type { Grade } from './types.ts'

test('Seed-Zufall: gleicher Startwert → gleiche Folge, Werte zwischen 0 und 1', () => {
  const a = seeded(42), b = seeded(42), c = seeded(43)
  const xs = Array.from({ length: 50 }, a)
  assert.deepEqual(xs, Array.from({ length: 50 }, b))
  assert.notDeepEqual(xs, Array.from({ length: 50 }, c))
  assert.ok(xs.every((x) => x >= 0 && x < 1))
})

test('Gewichte: Eule würfelt ihre Güte etwa nach den Chancen', () => {
  const rng = seeded(1), n = 6000, hits = [0, 0, 0]
  for (let i = 0; i < n; i++) hits[pickWeighted([0.5, 0.35, 0.15], rng)]++
  assert.ok(Math.abs(hits[0] / n - 0.5) < 0.03)
  assert.ok(Math.abs(hits[2] / n - 0.15) < 0.03)
})

test('Blitzstart: Güte nach Abstand zum Blitz, schnelles Schnippen zählt nicht als Blitz', () => {
  const c = TRICKS.start.cycle.normal
  assert.equal(startGrade(c, 'normal'), 2)
  assert.equal(startGrade(c + 100, 'normal'), 1)
  assert.equal(startGrade(c - 300, 'normal'), 0)
  assert.equal(startGrade(2 * c - 50, 'normal'), 2)
  assert.equal(startGrade(40, 'normal'), 0)
  assert.equal(startGrade(TRICKS.start.cycle.leicht + 200, 'leicht'), 1) // Leicht: breiteres Fenster
  assert.deepEqual(startRing(c * 1.25, 'normal'), { k: 0.25, flashes: 1 })
})

test('Glück im Leicht-Modus: zufälliges Loslassen trifft öfter als im Normal-Modus', () => {
  const share = (level: 'leicht' | 'normal') => {
    let good = 0
    for (let ms = 0; ms < 20000; ms++) if (startGrade(ms + 3000, level) > 0) good++
    return good / 20000
  }
  assert.ok(Math.abs(share('leicht') - 0.37) < 0.02)
  assert.ok(Math.abs(share('normal') - 0.28) < 0.02)
})

test('Super-Plopp: Tipp beim Berühren des Rings, ohne Tipp ploppt es nach dem Gut-Fenster', () => {
  const ring = TRICKS.plopp.ring.normal
  assert.equal(ploppGrade(ring, 'normal'), 2)
  assert.equal(ploppGrade(ring - 120, 'normal'), 1)
  assert.equal(ploppGrade(ring + 400, 'normal'), 0)
  assert.equal(ploppGrade(100, 'normal'), 0)
  assert.equal(ploppDeadline('normal'), ring + TRICKS.plopp.good.normal)
})

test('Eule: Loslassen und Tipp treffen genau die gewürfelte Güte (beide Modi)', () => {
  const rng = seeded(9)
  for (const level of TRICK_LEVELS) {
    for (const g of [0, 1, 2] as Grade[]) {
      for (let i = 0; i < 40; i++) {
        const hold = owlStartHold(g, level, rng, 1000)
        assert.equal(startGrade(hold, level), g, `${level} Start ${g} bei ${hold} ms`)
        assert.ok(hold >= 1000 - TRICKS.start.cycle[level] / 2)
        const tap = owlPloppTap(g, level, rng)
        if (g === 0) assert.equal(tap, null)
        else assert.equal(ploppGrade(tap as number, level), g)
      }
    }
  }
})

test('Drall-Rad: 5 Stufen, Start gerade, Werte gerundet und begrenzt', () => {
  assert.deepEqual([...SPIN_STEPS], [-1, -0.5, 0, 0.5, 1])
  assert.equal(spinOf(SPIN_START), 0)
  assert.equal(spinOf(0), -1)
  assert.equal(spinOf(4), 1)
  assert.equal(clampStep(9), 4)
  assert.equal(clampStep(-3), 0)
  assert.equal(clampStep(Number.NaN), SPIN_START)
  assert.equal(nearestStep(0.3), 3)
  assert.equal(nearestStep(-0.9), 0)
  assert.equal(nearestStep(0.2), 2)
})

test('Zeitlupe: nur wenn die geworfene Kugel langsam nah am Plattenrand rollt', () => {
  const s = newMatch(0)
  const b = makeBody(s.units[0][0], 0, 0, 0)
  s.bodies.push(b)
  s.thrown = b
  s.phase = 'roll'
  const plate = s.plates[3] // (195, 585), 124 × 88
  Object.assign(b, { x: plate.x, y: plate.y + 44 + 20, vx: 0, vy: -100 })
  assert.equal(isClose(s), true)
  b.vy = -300
  assert.equal(isClose(s), false) // zu schnell
  Object.assign(b, { x: 300, y: 690, vy: -100 })
  assert.equal(isClose(s), false) // weit weg von jeder Platte
})
