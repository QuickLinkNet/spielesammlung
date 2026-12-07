import { test } from 'node:test'
import assert from 'node:assert/strict'
import { distractors, dragTo, handAngles, keyOf, nudge, pickHand, sayTime, snapMinutes } from './time.ts'
import { makeTask } from './tasks.ts'

const seq = (seed: number) => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }

test('sagt die Uhrzeit wie Kinder sie lernen', () => {
  assert.equal(sayTime({ h: 3, m: 0 }), '3 Uhr')
  assert.equal(sayTime({ h: 3, m: 30 }), 'halb 4')
  assert.equal(sayTime({ h: 12, m: 30 }), 'halb 1')
  assert.equal(sayTime({ h: 3, m: 15 }), 'Viertel nach 3')
  assert.equal(sayTime({ h: 3, m: 45 }), 'Viertel vor 4')
  assert.equal(sayTime({ h: 3, m: 5 }), '5 nach 3')
  assert.equal(sayTime({ h: 3, m: 25 }), '5 vor halb 4')
  assert.equal(sayTime({ h: 3, m: 35 }), '5 nach halb 4')
  assert.equal(sayTime({ h: 3, m: 50 }), '10 vor 4')
  assert.equal(sayTime({ h: 11, m: 55 }), '5 vor 12')
})

test('Zeigerwinkel und Raster', () => {
  assert.deepEqual(handAngles({ h: 3, m: 0 }), { minute: 0, hour: 90 })
  assert.deepEqual(handAngles({ h: 12, m: 30 }), { minute: 180, hour: 15 })
  assert.equal(snapMinutes(37, 15), 30)
  assert.equal(snapMinutes(53, 15), 0)
  assert.equal(snapMinutes(37, 5), 35)
  assert.equal(snapMinutes(12, 60), 0)
})

test('Zeiger ziehen: großer Zeiger über die 12 nimmt den kleinen mit', () => {
  assert.deepEqual(dragTo({ h: 3, m: 45 }, 'minute', 6, 5), { h: 4, m: 0 })
  assert.deepEqual(dragTo({ h: 4, m: 5 }, 'minute', 330, 5), { h: 3, m: 55 })
  assert.deepEqual(dragTo({ h: 12, m: 50 }, 'minute', 30, 5), { h: 1, m: 5 })
  assert.deepEqual(dragTo({ h: 3, m: 0 }, 'hour', 181, 60), { h: 6, m: 0 })
  assert.deepEqual(dragTo({ h: 3, m: 30 }, 'hour', 5, 30), { h: 12, m: 30 })
  assert.deepEqual(dragTo({ h: 3, m: 0 }, 'minute', 90, 60), { h: 3, m: 0 }, 'volle Stunden: Minutenzeiger bleibt oben')
})

test('Schritt-Knöpfe: vor und zurück, auch über 12 hinweg', () => {
  assert.deepEqual(nudge({ h: 12, m: 55 }, 5, 1), { h: 1, m: 0 })
  assert.deepEqual(nudge({ h: 1, m: 0 }, 5, -1), { h: 12, m: 55 })
  assert.deepEqual(nudge({ h: 12, m: 0 }, 60, 1), { h: 1, m: 0 })
  assert.deepEqual(nudge({ h: 1, m: 0 }, 60, -1), { h: 12, m: 0 })
  assert.deepEqual(nudge({ h: 3, m: 45 }, 15, 1), { h: 4, m: 0 })
})

test('greift den Zeiger, der dem Finger am nächsten ist', () => {
  assert.equal(pickHand({ h: 3, m: 0 }, 80, 15), 'hour')
  assert.equal(pickHand({ h: 3, m: 0 }, 350, 15), 'minute')
  assert.equal(pickHand({ h: 3, m: 0 }, 350, 60), 'hour')
})

test('falsche Antworten: verschieden, im Raster, nie die richtige', () => {
  const rng = seq(7)
  for (const step of [60, 30, 15, 5, 1]) {
    for (let i = 0; i < 200; i++) {
      const h = 1 + (i % 12)
      const m = step >= 60 ? 0 : ((i * 7) % (60 / step)) * step
      const d = distractors({ h, m }, step, rng)
      assert.equal(d.length, 3)
      const keys = new Set([keyOf({ h, m }), ...d.map(keyOf)])
      assert.equal(keys.size, 4, `doppelt bei ${h}:${m} Schritt ${step}`)
      for (const t of d) {
        assert.ok(t.h >= 1 && t.h <= 12 && t.m >= 0 && t.m < 60)
        assert.equal(step >= 60 ? t.m : t.m % step, 0)
      }
    }
  }
})

test('Aufgaben wechseln die Art und wiederholen die Zeit nicht', () => {
  const rng = seq(3)
  let prev = null
  for (let i = 0; i < 300; i++) {
    const t = makeTask([60, 30, 15, 5, 1][i % 5], prev, rng)
    if (prev) assert.notEqual(t.kind, prev.kind)
    if (t.kind === 'set') assert.equal(t.choices.length, 0)
    else assert.ok(t.choices.length === 4 && t.choices.includes(t.answer))
    assert.ok(t.activity.emoji && t.activity.text)
    prev = t
  }
})
