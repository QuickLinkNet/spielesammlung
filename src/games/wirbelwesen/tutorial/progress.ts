/**
 * Sterne der Übungswiese je Konto (localStorage, wie „Wie letztes Mal“).
 * Rein-Funktionen (starsFrom, withStar, nextLesson) sind in Node testbar.
 */
const key = (userId: number) => `spielewelt.wirbelwesen.uebung.${userId}`

/** Liste geschaffter Lektions-ids aus gespeichertem JSON – Unbekanntes fällt weg. */
export function starsFrom(raw: string | null, known: readonly string[]): string[] {
  try {
    const value: unknown = JSON.parse(raw ?? '[]')
    if (!Array.isArray(value)) return []
    return known.filter((id) => value.includes(id))
  } catch {
    return []
  }
}

export const withStar = (stars: readonly string[], id: string): string[] => (stars.includes(id) ? [...stars] : [...stars, id])

/** Nächste noch nicht geschaffte Lektion (pulsiert auf der Karte); alle geschafft → null. */
export const nextLesson = (order: readonly string[], stars: readonly string[]): string | null =>
  order.find((id) => !stars.includes(id)) ?? null

/** Alle Lektionen geschafft? (→ Sticker) */
export const allDone = (order: readonly string[], stars: readonly string[]) => order.every((id) => stars.includes(id))

export function loadStars(userId: number, known: readonly string[]): string[] {
  try {
    return starsFrom(localStorage.getItem(key(userId)), known)
  } catch {
    return []
  }
}

export function saveStars(userId: number, stars: readonly string[]): void {
  try {
    localStorage.setItem(key(userId), JSON.stringify(stars))
  } catch {
    // privater Modus: dann eben ohne Sterne
  }
}
