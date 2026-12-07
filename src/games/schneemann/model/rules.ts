// Regeln für ein Wort: Buchstaben raten, bevor der Schneemann schmilzt. Rein (Node-Tests).

/** So viele Fehlversuche, dann ist der Schneemann geschmolzen. */
export const MAX_WRONG = 7

/** Allein gegen die Eule: so viele Wörter pro Spiel. */
export const WORDS_PER_GAME = 3

export interface WordRound {
  word: string
  emoji: string
  guessed: string[]
}

export type RoundStatus = 'raten' | 'geschafft' | 'geschmolzen'

export const letters = (word: string): string[] => [...word]

/** Buchstabe oder null (noch verdeckt), in Wort-Reihenfolge. */
export function mask(word: string, guessed: string[]): (string | null)[] {
  return letters(word).map((ch) => (guessed.includes(ch) ? ch : null))
}

export function wrongGuesses(word: string, guessed: string[]): string[] {
  const set = new Set(letters(word))
  return guessed.filter((g) => !set.has(g))
}

export function statusOf(r: WordRound): RoundStatus {
  if (letters(r.word).every((ch) => r.guessed.includes(ch))) return 'geschafft'
  if (wrongGuesses(r.word, r.guessed).length >= MAX_WRONG) return 'geschmolzen'
  return 'raten'
}

/** Buchstaben raten; doppelte oder nach Rundenende werden ignoriert. */
export function guess(r: WordRound, letter: string): WordRound {
  if (statusOf(r) !== 'raten' || r.guessed.includes(letter) || [...letter].length !== 1) return r
  return { ...r, guessed: [...r.guessed, letter] }
}

/** Die Eule rät mit (Tipp-Knopf): ein noch fehlender Buchstabe, häufige zuerst. */
export function hintLetter(r: WordRound): string | null {
  const missing = letters(r.word).filter((ch) => !r.guessed.includes(ch))
  if (missing.length === 0) return null
  const freq = new Map<string, number>()
  missing.forEach((ch) => freq.set(ch, (freq.get(ch) ?? 0) + 1))
  return [...freq.entries()].sort((a, b) => b[1] - a[1])[0][0]
}
