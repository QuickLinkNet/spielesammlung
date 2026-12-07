/** Uhr-Stufen – jedes Kind auf seiner eigenen, die Stufe wächst mit. */
export type LevelId = 'voll' | 'halb' | 'viertel' | 'fuenf' | 'minute'

export interface ClockLevel {
  id: LevelId
  label: string
  icon: string
  /** Raster des Minutenzeigers (60 = nur volle Stunden) */
  step: number
  /** Kleine Minuten-Zahlen außen am Zifferblatt als Hilfe */
  minuteLabels: boolean
}

export const LEVELS: ClockLevel[] = [
  { id: 'voll', label: 'Volle Stunden', icon: '🕒', step: 60, minuteLabels: false },
  { id: 'halb', label: 'Halbe Stunden', icon: '🕞', step: 30, minuteLabels: false },
  { id: 'viertel', label: 'Viertel nach & vor', icon: '🍰', step: 15, minuteLabels: false },
  { id: 'fuenf', label: '5-Minuten-Schritte', icon: '🖐️', step: 5, minuteLabels: true },
  { id: 'minute', label: 'Jede Minute', icon: '🎯', step: 1, minuteLabels: true },
]

export function findLevel(id: LevelId): ClockLevel {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0]
}

/** Startvorschlag nach Alter; Eltern (ohne Alter) bekommen die schwerste Stufe. */
export function levelForAge(age: number | null): LevelId {
  if (age === null) return 'minute'
  if (age <= 5) return 'voll'
  if (age === 6) return 'halb'
  if (age === 7) return 'viertel'
  if (age === 8) return 'fuenf'
  return 'minute'
}

export const GOALS = [
  { value: 5, label: 'Kurz', icon: '🐣' },
  { value: 10, label: 'Mittel', icon: '🐦' },
  { value: 15, label: 'Lang', icon: '🦉' },
] as const
