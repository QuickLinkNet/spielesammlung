// Kakao-Kessel: Kartenmix + Eulen-Verhalten. Werte per Simulation getuned (model/sim.test.ts).
// Muss zu api/src/Games/KakaoEngine.php passen (gleiche Zahlen).

export type Ingredient = 'milch' | 'zucker' | 'kakao' | 'vanille' | 'nuss'
export type Card = Ingredient | 'kater'

export interface IngredientInfo {
  id: Ingredient
  emoji: string
  name: string
  /** Kartenfarbe (Hintergrund) */
  color: string
}

/** Die 5 Zutaten für den Zauber-Kakao – Reihenfolge = Plätze im Kessel. */
export const INGREDIENTS: IngredientInfo[] = [
  { id: 'milch', emoji: '🥛', name: 'Milch', color: '#e9f3ff' },
  { id: 'zucker', emoji: '🍬', name: 'Zucker', color: '#ffe3f1' },
  { id: 'kakao', emoji: '🍫', name: 'Kakao', color: '#f1dcc8' },
  { id: 'vanille', emoji: '🌼', name: 'Vanille', color: '#fff4c2' },
  { id: 'nuss', emoji: '🌰', name: 'Haselnüsse', color: '#f5e2c9' },
]

export const KATER = { emoji: '🐈‍⬛', name: 'Kleckskater', color: '#d9d2f5' }

export function cardInfo(card: Card): { emoji: string; name: string; color: string } {
  return card === 'kater' ? KATER : INGREDIENTS.find((i) => i.id === card)!
}

/** Karten je Zutat */
export const COPIES = 6
/** Kleckskater im Stapel: 14 von 44 Karten ≈ 32 % */
export const KATERS = 14

/** Eulen-Stufen: Küken stoppt früh und zufällig, Eule meist nach 2 neuen, schlaue Eule rechnet. */
export const BOT = {
  /** Küken: nach jeder neuen Zutat mit dieser Wahrscheinlichkeit stoppen */
  kuekenStop: 0.55,
  /** Eule (leicht): Stopp-Wahrscheinlichkeit je Anzahl neuer Zutaten in der Schüssel (1, 2, 3+) */
  leichtStop: [0.3, 0.75, 1],
  /** Schlaue Eule: zieht weiter, solange Chance auf Neues > Kater-Chance × Verlust × Vorsicht */
  schlauCaution: 1.5,
  /** … und wird mutiger, wenn ein Gegner schon so viele Zutaten im Kessel hat */
  schlauHurryAt: 4,
  schlauHurryCaution: 0.5,
}
