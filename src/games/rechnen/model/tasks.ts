// Aufgaben-Generator: rein und ohne Imports, damit er auch direkt mit Node getestet werden kann.
import type { LevelId } from './levels'

export type Visual =
  | { kind: 'count'; emoji: string; count: number }
  | { kind: 'plus'; emoji: string; a: number; b: number }
  | { kind: 'minus'; emoji: string; a: number; b: number }
  | { kind: 'groups'; emoji: string; groups: number; size: number }

export interface Task {
  question: string
  answer: number
  /** 4 verschiedene Antworten, darunter die richtige */
  choices: number[]
  visual: Visual
}

export type Rng = () => number

const EMOJIS = ['🍎', '⭐', '🐞', '🍓', '⚽', '🐟', '🌸', '🧁']
const CHOICES = 4
/** Gruppenbilder beim Einmaleins nur, solange man sie noch zählen kann */
export const MAX_VISUAL_ITEMS = 30

const int = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1))
const pick = <T>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)]

function shuffle<T>(rng: Rng, items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function plus(rng: Rng, max: number, emoji: string): Omit<Task, 'choices'> {
  const a = int(rng, 1, max - 1)
  const b = int(rng, 1, max - a)
  return { question: `${a} + ${b}`, answer: a + b, visual: { kind: 'plus', emoji, a, b } }
}

function minus(rng: Rng, max: number, emoji: string): Omit<Task, 'choices'> {
  const a = int(rng, 2, max)
  const b = int(rng, 1, a - 1)
  return { question: `${a} − ${b}`, answer: a - b, visual: { kind: 'minus', emoji, a, b } }
}

function build(level: LevelId, rng: Rng): Omit<Task, 'choices'> {
  const emoji = pick(rng, EMOJIS)
  switch (level) {
    case 'zaehlen': {
      const count = int(rng, 1, 10)
      return { question: `Wie viele ${emoji}?`, answer: count, visual: { kind: 'count', emoji, count } }
    }
    case 'plus10':
      return plus(rng, 10, emoji)
    case 'plusminus10':
      return rng() < 0.5 ? plus(rng, 10, emoji) : minus(rng, 10, emoji)
    case 'plusminus20':
      return rng() < 0.5 ? plus(rng, 20, emoji) : minus(rng, 20, emoji)
    case 'mal': {
      const factor = pick(rng, [2, 5, 10])
      const n = int(rng, 1, 10)
      const [a, b] = rng() < 0.5 ? [n, factor] : [factor, n]
      return { question: `${a} · ${b}`, answer: a * b, visual: { kind: 'groups', emoji, groups: a, size: b } }
    }
  }
}

/** Falsche Antworten in der Nähe der richtigen – so wird geraten statt gerechnet nicht belohnt. */
function choicesFor(answer: number, level: LevelId, rng: Rng): number[] {
  const min = level === 'zaehlen' ? 1 : 0
  const max = level === 'mal' ? 100 : level === 'plusminus20' ? 20 : 10
  const near = level === 'mal' ? [-10, -5, -2, 2, 5, 10, 1, -1] : [-1, 1, -2, 2, -3, 3, -4, 4]
  const pool = shuffle(rng, [...new Set(near.map((d) => answer + d))].filter((v) => v >= min && v <= max && v !== answer))
  // Rand-Fälle (z. B. Antwort 1 bei "bis 10") mit weiteren Zahlen auffüllen.
  for (let v = min; pool.length < CHOICES - 1 && v <= max; v++) {
    if (v !== answer && !pool.includes(v)) pool.push(v)
  }
  return shuffle(rng, [answer, ...pool.slice(0, CHOICES - 1)])
}

/** Neue Aufgabe; wiederholt nie direkt die vorige. */
export function makeTask(level: LevelId, previous: Task | null = null, rng: Rng = Math.random): Task {
  let base = build(level, rng)
  for (let tries = 0; previous && base.question === previous.question && tries < 10; tries++) base = build(level, rng)
  return { ...base, choices: choicesFor(base.answer, level, rng) }
}
