import type { LevelId } from './shot.ts'

export type { LevelId }

/** Torwart-Stufen – jedes Kind auf seiner eigenen, die Stufe wächst mit. */
export const LEVELS: { id: LevelId; label: string; icon: string }[] = [
  { id: 'leicht', label: 'Verschlafener Igel', icon: '😴' },
  { id: 'mittel', label: 'Flinker Igel', icon: '🦔' },
  { id: 'profi', label: 'Super-Igel', icon: '⚡' },
]

export function findLevel(id: LevelId) {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0]
}

export function levelForAge(age: number | null): LevelId {
  if (age === null) return 'profi'
  if (age <= 6) return 'leicht'
  if (age <= 8) return 'mittel'
  return 'profi'
}

/** Schüsse pro Runde */
export const GOALS = [
  { value: 5, label: 'Kurz', icon: '⚽' },
  { value: 10, label: 'Mittel', icon: '⚽⚽' },
  { value: 15, label: 'Lang', icon: '⚽⚽⚽' },
] as const
