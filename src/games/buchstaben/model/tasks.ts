// Aufgaben-Generator: rein (Zufall als Parameter), damit er direkt mit Node getestet werden kann.
import type { ZooLevelId } from './levels'
import { ALPHABET, WORDS } from './words.ts'
import type { ZooWord } from './words.ts'

export type Rng = () => number

export interface ChoiceTask {
  kind: 'choice'
  word: ZooWord
  /** Position des gesuchten Buchstabens */
  gap: number
  answer: string
  choices: string[]
}

export interface BuildTask {
  kind: 'build'
  word: ZooWord
  /** Buchstaben gemischt (nie schon in richtiger Reihenfolge) */
  tiles: string[]
}

export type ZooTask = ChoiceTask | BuildTask

/** Wörter beim Bauen nicht zu lang, sonst wird es für Kinder mühsam */
export const MAX_BUILD_LENGTH = 7
const CHOICES = 4

const pick = <T>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)]

function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function poolFor(level: ZooLevelId): ZooWord[] {
  if (level === 'anlaut') return WORDS.filter((w) => w.clearStart)
  if (level === 'bauen') return WORDS.filter((w) => w.word.length <= MAX_BUILD_LENGTH)
  return WORDS
}

function choiceTask(word: ZooWord, gap: number, rng: Rng): ChoiceTask {
  const answer = word.word[gap]
  // Falsche Antworten dürfen nicht an der Lücke "auch passen" und nicht doppelt vorkommen.
  const wrong = shuffle(rng, ALPHABET.filter((l) => l !== answer)).slice(0, CHOICES - 1)
  return { kind: 'choice', word, gap, answer, choices: shuffle(rng, [answer, ...wrong]) }
}

function buildTask(word: ZooWord, rng: Rng): BuildTask {
  const letters = word.word.split('')
  let tiles = shuffle(rng, letters)
  for (let tries = 0; tiles.join('') === word.word && tries < 10; tries++) tiles = shuffle(rng, letters)
  return { kind: 'build', word, tiles }
}

/** Neue Aufgabe; nie dasselbe Wort direkt hintereinander. */
export function makeTask(level: ZooLevelId, previous: ZooTask | null = null, rng: Rng = Math.random): ZooTask {
  const pool = poolFor(level).filter((w) => w.word !== previous?.word.word)
  const word = pick(rng, pool)
  if (level === 'bauen') return buildTask(word, rng)
  // "Was fehlt?": nie der erste Buchstabe – das übt schon die Anlaut-Stufe.
  const gap = level === 'anlaut' ? 0 : 1 + Math.floor(rng() * (word.word.length - 1))
  return choiceTask(word, gap, rng)
}
