import assert from 'node:assert/strict'
import test from 'node:test'
import { newMatch } from './match.ts'
import { planOwlThrow } from './owl.ts'
import { resolveThrow } from './resolve.ts'
import { seeded } from './seed.ts'
import { applySnapshot, checksum, takeSnapshot, turnAngle, turnReason, turnThrow } from './snapshot.ts'
import type { Snapshot } from './snapshot.ts'

const TEAMS = [['flammo', 'glimmi', 'pustel'], ['blubbo', 'moosel', 'huschel']] as const

/** Sitz 0 rechnet in Server-Sicht, Sitz 1 in seiner gedrehten Sicht (er selbst unten). */
function pair() {
  const a = newMatch(1, ['leicht', 'normal'], [TEAMS[0], TEAMS[1]])
  const b = newMatch(0, ['normal', 'leicht'], [TEAMS[1], TEAMS[0]])
  return { a, b }
}

test('Winkel drehen: zweimal gedreht = wie vorher, bleibt in (−π, π]', () => {
  for (const x of [-Math.PI / 2, 0.3, Math.PI, -3]) {
    const y = turnAngle(x, true)
    assert.ok(y > -Math.PI - 1e-9 && y <= Math.PI + 1e-9)
    assert.ok(Math.abs(Math.cos(turnAngle(y, true)) - Math.cos(x)) < 1e-12 && Math.abs(Math.sin(turnAngle(y, true)) - Math.sin(x)) < 1e-12)
  }
  assert.equal(turnAngle(1, false), 1)
})

test('Beide Sichten beginnen mit demselben Endstand', () => {
  const { a, b } = pair()
  assert.equal(checksum(takeSnapshot(a, false)), checksum(takeSnapshot(b, true)))
})

test('Online-Partie: Wiederholung am anderen Gerät + Endstand-Übernahme hält beide gleich', () => {
  const { a, b } = pair()
  const rng = seeded(7)
  let adopted = 0, n = 0
  while (a.phase !== 'over' && n++ < 40) {
    // wer dran ist, wirft an seinem Gerät (eigene Sicht), das andere spielt nach
    const seat = a.turn
    const [mine, theirs] = seat === 0 ? [a, b] : [b, a]
    const flip = seat === 1
    const t = planOwlThrow(mine, 'schlau', rng, 0)
    resolveThrow(mine, t)
    const snap = takeSnapshot(mine, flip)
    const sum = checksum(snap)
    const sent = JSON.parse(JSON.stringify(snap)) as Snapshot
    resolveThrow(theirs, turnThrow(t, true))
    if (checksum(takeSnapshot(theirs, !flip)) !== sum) {
      applySnapshot(theirs, sent, !flip)
      adopted++
    }
    assert.equal(checksum(takeSnapshot(theirs, !flip)), sum, `Wurf ${n}: Endstand gleich`)
    assert.equal(a.phase, b.phase)
  }
  assert.equal(a.phase, 'over', 'Partie endet')
  assert.equal(a.winner, 1 - (b.winner as number), 'Sieger aus beiden Sichten derselbe')
  assert.ok(adopted <= n)
})

test('Abweichender Stand wird durch den Endstand ersetzt', () => {
  const { a, b } = pair()
  resolveThrow(a, { slot: 0, power: 0.7, angle: -Math.PI / 2, spin: 0.5, start: 1, plopp: 2 })
  const snap = takeSnapshot(a, false)
  b.units[0][2].hp = 1
  b.score = [2, 0]
  applySnapshot(b, snap, true)
  assert.equal(checksum(takeSnapshot(b, true)), checksum(snap))
  assert.deepEqual(b.score, [a.score[1], a.score[0]])
  for (const body of b.bodies) assert.ok(body.unit === b.units[body.unit.side][body.unit.slot], 'Kugeln zeigen auf die eigenen Wesen')
})

test('Finale-Grund dreht mit, alter Endstand mit [wonBy, held, holder] wird noch gelesen', () => {
  const r = { kind: 'gong', battles: [1, 0], counted: [1, 2], tie: null } as const
  assert.deepEqual(turnReason({ ...r, battles: [1, 0], counted: [1, 2] }, true), { kind: 'gong', battles: [0, 1], counted: [2, 1], tie: null })
  const { a, b } = pair()
  const snap = takeSnapshot(a, false)
  assert.ok(snap.plates.every((p) => p === null))
  const old = { ...snap, plates: snap.plates.map((_, k) => [k === 0 ? 0 : null, null, null]) } as unknown as Snapshot
  applySnapshot(b, old, true)
  const flipped = b.plates.find((p) => p.wonBy !== null)
  assert.equal(flipped?.wonBy, 1, 'Sitz 0 hat die Platte – für Sitz 1 ist das der Gegner')
})
