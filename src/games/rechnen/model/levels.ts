/** Rechenstufen – jeder Spieler bekommt seine eigene, so können Geschwister fair zusammen spielen. */
export type LevelId = 'zaehlen' | 'plus10' | 'plusminus10' | 'plusminus20' | 'mal'

export interface RocketLevel {
  id: LevelId
  label: string
  icon: string
  /** Bildhilfe (Äpfel, Sterne …) immer zeigen oder erst zur Auflösung nach einem Fehler */
  visual: 'always' | 'reveal'
}

export const LEVELS: RocketLevel[] = [
  { id: 'zaehlen', label: 'Zählen bis 10', icon: '🍎', visual: 'always' },
  { id: 'plus10', label: 'Plus bis 10', icon: '➕', visual: 'always' },
  { id: 'plusminus10', label: 'Plus & Minus bis 10', icon: '➖', visual: 'reveal' },
  { id: 'plusminus20', label: 'Plus & Minus bis 20', icon: '🔢', visual: 'reveal' },
  { id: 'mal', label: 'Einmaleins 2 · 5 · 10', icon: '✖️', visual: 'reveal' },
]

export function findLevel(id: LevelId): RocketLevel {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0]
}

/** Startvorschlag nach Alter; Eltern (ohne Alter) bekommen die schwerste Stufe. */
export function levelForAge(age: number | null): LevelId {
  if (age === null) return 'mal'
  if (age <= 4) return 'zaehlen'
  if (age === 5) return 'plus10'
  if (age === 6) return 'plusminus10'
  if (age === 7) return 'plusminus20'
  return 'mal'
}

export const GOALS = [
  { value: 5, label: 'Kurz', icon: '🛰️' },
  { value: 10, label: 'Mittel', icon: '🌙' },
  { value: 15, label: 'Lang', icon: '🪐' },
] as const
