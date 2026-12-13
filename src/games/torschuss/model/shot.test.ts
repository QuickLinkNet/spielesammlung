import { test } from 'node:test'
import assert from 'node:assert/strict'
import { keeperSkill, resolveShot, seededRandom, shotFromSwipe, shotFromTap, starsFor } from './shot.ts'
import type { Pitch, Shot } from './shot.ts'

const PITCH: Pitch = { ballX: 200, ballY: 260, goalCenterX: 200, goalHalf: 120, goalBottom: 140, goalTop: 40 }
const swipe = (dx: number, dy: number, ms: number, bow = 0) => [
  { x: 200, y: 260, t: 0 },
  { x: 200 + dx / 2 + bow, y: 260 + dy / 2, t: ms / 2 },
  { x: 200 + dx, y: 260 + dy, t: ms },
]
const never = () => 1 // Torwart reagiert nie
const always = () => 0

test('Wisch nach oben-mitte zielt auf die Tormitte', () => {
  const s = shotFromSwipe(swipe(0, -120, 150), PITCH)
  assert.ok(s)
  assert.ok(Math.abs(s.x) < 0.01)
  assert.ok(s.y > 0 && s.y < 1)
})

test('Wisch schräg nach rechts zielt nach rechts, nach unten oder zu kurz = kein Schuss', () => {
  const s = shotFromSwipe(swipe(40, -100, 150), PITCH)
  assert.ok(s && s.x > 0.3 && s.x < 1)
  assert.equal(shotFromSwipe(swipe(0, 80, 150), PITCH), null)
  assert.equal(shotFromSwipe(swipe(3, -8, 150), PITCH), null)
})

test('schneller Wisch = mehr Kraft, gebogener Wisch = Kurve in Bogenrichtung', () => {
  const slow = shotFromSwipe(swipe(0, -120, 600), PITCH)
  const fast = shotFromSwipe(swipe(0, -120, 100), PITCH)
  assert.ok(slow && fast && fast.power > slow.power)
  const curved = shotFromSwipe(swipe(0, -120, 150, 30), PITCH)
  assert.ok(curved && curved.x > 0.1 && curved.aimX === 0)
})

test('neben das Tor = daneben, knapp = Pfosten, frei = Tor', () => {
  const skill = keeperSkill('leicht', 0)
  const shot = (x: number): Shot => ({ aimX: x, x, y: 0.5, power: 0.5 })
  assert.equal(resolveShot(shot(1.4), 0, skill, never).outcome, 'daneben')
  assert.equal(resolveShot(shot(1.05), 0, skill, never).outcome, 'pfosten')
  assert.equal(resolveShot(shot(0.8), 0, skill, never).outcome, 'tor')
})

test('Torwart hält, was direkt auf ihn kommt – aber nicht die Kurve', () => {
  const skill = keeperSkill('mittel', 0)
  assert.equal(resolveShot({ aimX: 0, x: 0, y: 0.3, power: 0.3 }, 0, skill, never).outcome, 'gehalten')
  const curved = resolveShot({ aimX: 0.5, x: 0.95, y: 0.3, power: 0.9 }, 0, skill, always)
  assert.ok(curved.dived)
  assert.equal(curved.outcome, 'tor')
})

test('hoch in die Ecke mit Zielscheibe = Bonus', () => {
  const r = resolveShot({ aimX: 0.75, x: 0.75, y: 0.7, power: 0.8 }, -0.5, keeperSkill('leicht', 0), never, 1)
  assert.equal(r.outcome, 'tor')
  assert.equal(r.bonus, true)
  assert.equal(resolveShot({ aimX: 0.75, x: 0.75, y: 0.7, power: 0.8 }, -0.5, keeperSkill('leicht', 0), never, -1).bonus, false)
})

test('Torwart wird mit mehr Toren etwas besser, bleibt aber schlagbar', () => {
  const a = keeperSkill('leicht', 0)
  const b = keeperSkill('leicht', 20)
  assert.ok(b.reach > a.reach && b.diveChance > a.diveChance)
  assert.ok(b.diveChance <= 0.85 && b.reach < 0.4)
})

test('5-Jähriger trifft oft: zufällige Wische auf „leicht“ ergeben viele Tore', () => {
  const rand = seededRandom(42)
  let goals = 0
  for (let i = 0; i < 200; i++) {
    const s = shotFromSwipe(swipe((rand() - 0.5) * 120, -100 - rand() * 60, 120 + rand() * 400), PITCH)
    assert.ok(s)
    const kx = Math.sin(i) * 0.45
    if (resolveShot(s, kx, keeperSkill('leicht', goals % 8), rand).outcome === 'tor') goals++
  }
  assert.ok(goals > 100, `nur ${goals} Tore`)
})

test('Sterne nach Toren, gesäter Zufall ist wiederholbar', () => {
  assert.equal(starsFor(8, 10), 3)
  assert.equal(starsFor(5, 10), 2)
  assert.equal(starsFor(0, 10), 1)
  const a = seededRandom(7)
  const b = seededRandom(7)
  assert.equal(a(), b())
})

test('Antippen im Tor schießt genau dorthin, daneben antippen nicht', () => {
  const s = shotFromTap({ x: 290, y: 60 }, PITCH)
  assert.ok(s && Math.abs(s.x - 0.75) < 0.01 && Math.abs(s.y - 0.8) < 0.01)
  assert.equal(shotFromTap({ x: 200, y: 280 }, PITCH), null)
})
