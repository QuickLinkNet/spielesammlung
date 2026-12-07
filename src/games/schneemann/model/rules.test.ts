import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guess, hintLetter, mask, MAX_WRONG, statusOf, wrongGuesses } from './rules.ts'
import { ALPHABET, pickChoices, WORDS, wordsFor } from './words.ts'

test('Wörter: nur Buchstaben der Tastatur, Bild dabei, keine doppelten', () => {
  const seen = new Set<string>()
  for (const w of WORDS) {
    assert.ok([...w.word].every((ch) => ALPHABET.includes(ch)), w.word)
    assert.ok(w.emoji.length > 0, w.word)
    assert.ok(!seen.has(w.word), `doppelt: ${w.word}`)
    seen.add(w.word)
  }
  for (const level of ['bild', 'kurz', 'lang'] as const) assert.ok(wordsFor(level).length >= 12, level)
})

test('Raten deckt alle gleichen Buchstaben auf', () => {
  let r = { word: 'ANANAS', emoji: '🍍', guessed: [] as string[] }
  r = guess(r, 'A')
  assert.deepEqual(mask(r.word, r.guessed), ['A', null, 'A', null, 'A', null])
  assert.equal(guess(r, 'A'), r)
  r = guess(guess(r, 'N'), 'S')
  assert.equal(statusOf(r), 'geschafft')
  assert.equal(guess(r, 'X'), r)
})

test('Umlaute zählen als eigener Buchstabe', () => {
  const r = guess({ word: 'BÄR', emoji: '🐻', guessed: [] }, 'A')
  assert.deepEqual(wrongGuesses(r.word, r.guessed), ['A'])
})

test('nach sieben Fehlern ist der Schneemann geschmolzen', () => {
  let r = { word: 'EIS', emoji: '🍦', guessed: [] as string[] }
  for (const ch of 'ABCDFGH') r = guess(r, ch)
  assert.equal(wrongGuesses(r.word, r.guessed).length, MAX_WRONG)
  assert.equal(statusOf(r), 'geschmolzen')
})

test('Tipp nennt einen fehlenden, häufigen Buchstaben', () => {
  assert.equal(hintLetter({ word: 'BANANE', emoji: '🍌', guessed: ['B'] }), 'A')
  assert.equal(hintLetter({ word: 'EIS', emoji: '🍦', guessed: ['E', 'I', 'S'] }), null)
})

test('Auswahl: verschiedene Wörter, vermeidet schon gespielte', () => {
  let n = 0
  const rng = () => ((n = (n * 7 + 3) % 11) / 11)
  const picks = pickChoices('bild', 6, rng, ['HUND'])
  assert.equal(new Set(picks.map((p) => p.word)).size, 6)
  assert.ok(!picks.some((p) => p.word === 'HUND'))
})
