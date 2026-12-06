export type PatternLevelId = 'ab' | 'abc' | 'luecke' | 'zahlen'

export interface PatternLevel {
  id: PatternLevelId
  label: string
  icon: string
  hint: string
}

export const LEVELS: PatternLevel[] = [
  { id: 'ab', label: 'Abwechseln', icon: '🍎', hint: 'Was kommt als Nächstes?' },
  { id: 'abc', label: 'Lange Muster', icon: '🌈', hint: 'Was kommt als Nächstes?' },
  { id: 'luecke', label: 'Lücke finden', icon: '🔍', hint: 'Was gehört in die Lücke?' },
  { id: 'zahlen', label: 'Zahlenreihen', icon: '🔢', hint: 'Welche Zahl kommt als Nächstes?' },
]

export function findLevel(id: PatternLevelId): PatternLevel {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0]
}

export function levelForAge(age: number | null): PatternLevelId {
  if (age !== null && age <= 4) return 'ab'
  if (age !== null && age <= 5) return 'abc'
  if (age !== null && age <= 6) return 'luecke'
  return 'zahlen'
}

export const GOALS = [
  { value: 5, label: 'Armband', icon: '📿' },
  { value: 10, label: 'Kette', icon: '💎' },
  { value: 15, label: 'Lange Kette', icon: '👑' },
] as const
