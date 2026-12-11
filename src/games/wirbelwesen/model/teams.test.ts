import assert from 'node:assert/strict'
import test from 'node:test'
import { CREATURES, creatureById, DEFAULT_TEAMS } from '../config/creatures.ts'
import { BEATS } from '../config/elements.ts'
import { seeded } from './seed.ts'
import { counterIndex, isTeam, leaderElement, makeLeader, owlDraft, randomTeam, toggle } from './teams.ts'

const elementOf = (id: string) => creatureById(id).element

test('12 Wesen, je 2 pro Element, jedes mit Fähigkeit', () => {
  assert.equal(CREATURES.length, 12)
  const count = new Map<string, number>()
  for (const c of CREATURES) count.set(c.element, (count.get(c.element) ?? 0) + 1)
  assert.deepEqual([...count.values()], [2, 2, 2, 2, 2, 2])
  assert.ok(CREATURES.every((c) => c.ability && c.kraft / 10 + c.tempo + c.drall >= 43 && c.kraft / 10 + c.tempo + c.drall <= 45))
  assert.equal(elementOf('blattzahn'), 'earth')
})

test('Team-Wahl: antippen = rein, nochmal = raus, höchstens 3, Anführer nach vorn', () => {
  let t = toggle([], 'flammo')
  t = toggle(t, 'pustel')
  t = toggle(t, 'glimmi')
  assert.deepEqual(t, ['flammo', 'pustel', 'glimmi'])
  assert.deepEqual(toggle(t, 'moosel'), ['flammo', 'pustel', 'moosel']) // voll: tauscht den letzten Platz, Anführer bleibt
  assert.deepEqual(toggle(t, 'gibtsnicht'), t)
  assert.deepEqual(toggle(t, 'pustel'), ['flammo', 'glimmi'])
  assert.deepEqual(makeLeader(t, 'glimmi'), ['glimmi', 'flammo', 'pustel'])
  assert.equal(leaderElement(makeLeader(t, 'glimmi')), 'light')
  assert.equal(isTeam(t), true)
  assert.equal(isTeam(['flammo', 'flammo', 'pustel']), false)
  assert.equal(isTeam(['flammo', 'pustel', 'gibtsnicht']), false)
  assert.equal(isTeam(null), false)
})

test('Zufall: drei verschiedene Elemente, gleicher Startwert → gleiches Team', () => {
  for (let seed = 1; seed < 40; seed++) {
    const t = randomTeam(seeded(seed), DEFAULT_TEAMS[0])
    assert.equal(isTeam(t), true)
    assert.equal(new Set(t.map(elementOf)).size, 3)
    assert.ok(t.every((id) => !DEFAULT_TEAMS[0].includes(id)))
  }
  assert.deepEqual(randomTeam(seeded(3)), randomTeam(seeded(3)))
})

test('Schlaue Eule kontert Anführer und 2. Wesen, nimmt keins von deinen', () => {
  for (let seed = 1; seed < 40; seed++) {
    const mine = randomTeam(seeded(seed))
    const owl = owlDraft(mine, 'schlau', seeded(seed + 100))
    assert.equal(isTeam(owl), true)
    assert.ok(owl.every((id) => !mine.includes(id)))
    assert.equal(BEATS[elementOf(owl[0])], elementOf(mine[0]), 'Anführer gekontert')
    assert.equal(BEATS[elementOf(owl[1])], elementOf(mine[1]), '2. Wesen gekontert')
    assert.equal(counterIndex(elementOf(owl[0]), mine), 0)
  }
})

test('Leichte Eule: zufällig, drei verschiedene Elemente; Konter unmöglich → trotzdem volles Team', () => {
  const owl = owlDraft(DEFAULT_TEAMS[0], 'leicht', seeded(8))
  assert.equal(new Set(owl.map(elementOf)).size, 3)
  // Beide Wasser-Wesen sind schon weg: Flammo lässt sich nicht kontern
  const hard = owlDraft(['flammo', 'blubbo', 'wellix'], 'schlau', seeded(2))
  assert.equal(isTeam(hard), true)
  assert.ok(hard.every((id) => !['flammo', 'blubbo', 'wellix'].includes(id)))
})
