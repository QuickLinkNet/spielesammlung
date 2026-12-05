export interface MemoryDeck {
  id: string
  label: string
  icon: string
  faces: string[]
}

export const DECKS: MemoryDeck[] = [
  { id: 'tiere', label: 'Tiere', icon: '🐶',
    faces: ['🐶', '🐱', '🦁', '🐸', '🐵', '🐼', '🐧', '🦊', '🐰', '🐻', '🐨', '🐯', '🦄', '🐙', '🐢', '🦋'] },
  { id: 'fahrzeuge', label: 'Fahrzeuge', icon: '🚒',
    faces: ['🚗', '🚒', '🚑', '🚜', '🚂', '✈️', '🚀', '🚁', '⛵', '🚲', '🛵', '🚌', '🚓', '🏎️', '🚤', '🛸'] },
  { id: 'essen', label: 'Lecker', icon: '🍓',
    faces: ['🍎', '🍌', '🍓', '🍇', '🍉', '🍒', '🍍', '🥕', '🍕', '🍦', '🧁', '🍪', '🥨', '🌽', '🍋', '🥝'] },
  { id: 'natur', label: 'Natur', icon: '🌻',
    faces: ['🌻', '🌈', '⭐', '🌙', '☀️', '❄️', '🍄', '🌵', '🌳', '🌷', '🔥', '💧', '⚡', '🍁', '🐚', '🌍'] },
]

export interface MemoryLevel {
  id: 'leicht' | 'mittel' | 'schwer' | 'profi'
  label: string
  pairs: number
  /** Spalten im Hoch- bzw. Querformat */
  colsPortrait: number
  colsLandscape: number
}

export const LEVELS: MemoryLevel[] = [
  { id: 'leicht', label: 'Leicht', pairs: 6, colsPortrait: 3, colsLandscape: 4 },
  { id: 'mittel', label: 'Mittel', pairs: 8, colsPortrait: 4, colsLandscape: 4 },
  { id: 'schwer', label: 'Schwer', pairs: 12, colsPortrait: 4, colsLandscape: 6 },
  { id: 'profi', label: 'Profi', pairs: 15, colsPortrait: 5, colsLandscape: 6 },
]

/** Vorschlag je Alter (jüngstes Kind zählt): 5 → leicht, 7 → mittel, älter → schwer. */
export function levelForAge(age: number | null | undefined): MemoryLevel {
  const a = age ?? 8
  if (a <= 5) return LEVELS[0]
  if (a <= 7) return LEVELS[1]
  return LEVELS[2]
}

export function levelForPairs(pairs: number): MemoryLevel {
  return LEVELS.find((l) => l.pairs === pairs) ?? LEVELS[2]
}
