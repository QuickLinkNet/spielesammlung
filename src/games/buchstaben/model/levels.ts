export type ZooLevelId = 'anlaut' | 'fehlt' | 'bauen'

export interface ZooLevel {
  id: ZooLevelId
  label: string
  icon: string
  hint: string
}

export const LEVELS: ZooLevel[] = [
  { id: 'anlaut', label: 'Erster Buchstabe', icon: '🅰️', hint: 'Womit fängt es an?' },
  { id: 'fehlt', label: 'Was fehlt?', icon: '🔍', hint: 'Welcher Buchstabe fehlt?' },
  { id: 'bauen', label: 'Wort bauen', icon: '🧱', hint: 'Tippe die Buchstaben der Reihe nach.' },
]

export function findLevel(id: ZooLevelId): ZooLevel {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0]
}

export function levelForAge(age: number | null): ZooLevelId {
  if (age !== null && age <= 5) return 'anlaut'
  if (age !== null && age <= 7) return 'fehlt'
  return 'bauen'
}

export const GOALS = [
  { value: 5, label: 'Kleiner Zoo', icon: '🏡' },
  { value: 10, label: 'Großer Zoo', icon: '🏞️' },
  { value: 15, label: 'Riesen-Zoo', icon: '🌍' },
] as const
