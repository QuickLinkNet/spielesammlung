// Muster-Generator: rein (Zufall als Parameter), direkt mit Node testbar.
import type { PatternLevelId } from './levels'

export type Rng = () => number
export type Item = string | number

export interface PatternTask {
  /** Gezeigte Reihe; null = Lücke */
  items: (Item | null)[]
  gap: number
  answer: Item
  choices: Item[]
  /** Länge des sich wiederholenden Bausteins (Symbole) – für die Erklärung nach einem Fehler */
  unit: number
  /** Schrittweite bei Zahlenreihen (z. B. +2), sonst null */
  step: number | null
}

const THEMES: string[][] = [
  ['🍎', '🍌', '🍇', '🍓', '🍊'],
  ['🐶', '🐱', '🐭', '🐰', '🐸'],
  ['🟥', '🟦', '🟨', '🟩', '🟪'],
  ['⭐', '🌙', '☀️', '☁️', '⚡'],
  ['🚗', '🚂', '✈️', '🚀', '🚲'],
  ['🌸', '🌻', '🍀', '🌵', '🍄'],
]

/** Bausteine als Index-Folgen: AB, ABC, AAB, ABB, AABB, ABCB */
const UNITS: Record<'ab' | 'abc' | 'luecke', number[][]> = {
  ab: [[0, 1]],
  abc: [[0, 1, 2], [0, 0, 1], [0, 1, 1], [0, 0, 1, 1]],
  luecke: [[0, 1], [0, 1, 2], [0, 0, 1], [0, 1, 1], [0, 0, 1, 1], [0, 1, 2, 1]],
}

/** Längste Reihe (AABB: 2 × 4 + 1) – passt auch auf dem Handy in eine Zeile */
export const MAX_ITEMS = 9

const int = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1))
const pick = <T>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)]

function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function symbolTask(level: 'ab' | 'abc' | 'luecke', rng: Rng): PatternTask {
  const unit = pick(rng, UNITS[level])
  const symbols = shuffle(rng, pick(rng, THEMES))
  const kinds = Math.max(...unit) + 1
  // Zwei ganze Wiederholungen sichtbar, dann ein Stück weiter – höchstens MAX_ITEMS, damit es in eine Zeile passt.
  const length = unit.length * 2 + (unit.length >= 3 ? 1 : int(rng, 1, 2))
  const full = Array.from({ length }, (_, i) => symbols[unit[i % unit.length]])
  const gap = level === 'luecke' ? int(rng, unit.length, length - 2) : length - 1
  const answer = full[gap]
  // Kleine Kinder: 3 Antworten, sonst 4 – immer alle Symbole des Musters plus fremde aus dem Thema.
  const count = level === 'ab' ? 3 : 4
  const others = symbols.slice(kinds).slice(0, Math.max(0, count - kinds))
  const choices = shuffle(rng, [...symbols.slice(0, kinds), ...others]).slice(0, Math.max(count, kinds))
  return { items: full.map((s, i) => (i === gap ? null : s)), gap, answer, choices, unit: unit.length, step: null }
}

function numberTask(rng: Rng): PatternTask {
  const step = pick(rng, [1, 2, 2, 3, 5, 10, -1, -2])
  const count = 4
  const start = step > 0 ? int(rng, 0, 10) : int(rng, Math.abs(step) * count, 20)
  const seq = Array.from({ length: count + 1 }, (_, i) => start + i * step)
  const answer = seq[count]
  const wrong = [answer + 1, answer - 1, answer + step, answer - step, answer + 2, seq[count - 1]]
    .filter((v) => v >= 0 && v !== answer)
  const choices = shuffle(rng, [answer, ...shuffle(rng, [...new Set(wrong)]).slice(0, 3)])
  return { items: [...seq.slice(0, count), null], gap: count, answer, choices, unit: 1, step }
}

const sameTask = (a: PatternTask, b: PatternTask | null) => b !== null && a.items.join() === b.items.join()

/** Neue Aufgabe; wiederholt nie direkt die vorige. */
export function makeTask(level: PatternLevelId, previous: PatternTask | null = null, rng: Rng = Math.random): PatternTask {
  const build = () => (level === 'zahlen' ? numberTask(rng) : symbolTask(level, rng))
  let task = build()
  for (let tries = 0; sameTask(task, previous) && tries < 10; tries++) task = build()
  return task
}
