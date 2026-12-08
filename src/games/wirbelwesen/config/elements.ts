/**
 * Sechs Elemente in zwei Kreisen (Pfeil = „schlägt“), zwischen den Kreisen gibt es keinen Vorteil:
 *   Natur:  🔥 Feuer → 🌱 Erde → 💧 Wasser → 🔥
 *   Himmel: 🌟 Licht → 🌙 Schatten → 💨 Wind → 🌟
 */
export type Element = 'fire' | 'earth' | 'water' | 'light' | 'shadow' | 'wind'

/** Spezial-Kraftplatten (perlweiß). Heil, Magnet, Frost folgen mit den Arenen (Etappe 4). */
export type SpecialPlate = 'shield'

/** Kraftplatte: ein Element (Bonus für gleiche Wesen) oder eine Spezialplatte. */
export type PlateKind = Element | SpecialPlate

export interface ElementStyle {
  name: string
  icon: string
  /** Hauptfarbe (Kugel, Platte) */
  color: string
  /** helle Farbe (Leuchten, Verlauf) */
  light: string
  /** dunkler Kern statt Hauptfarbe (Schatten hebt sich so von der lila Arena ab) */
  core?: string
}

export const ELEMENTS: Record<Element, ElementStyle> = {
  fire: { name: 'Feuer', icon: '🔥', color: '#ff6a3d', light: '#ffd36b' },
  earth: { name: 'Erde', icon: '🌱', color: '#5fbf4a', light: '#d4f27a' },
  water: { name: 'Wasser', icon: '💧', color: '#3fb2ff', light: '#a8ecff' },
  light: { name: 'Licht', icon: '🌟', color: '#ffd23f', light: '#fff6c4' },
  shadow: { name: 'Schatten', icon: '🌙', color: '#7b54f0', light: '#d9c4ff', core: '#2b2250' },
  wind: { name: 'Wind', icon: '💨', color: '#38d6d0', light: '#d9fffb' },
}

export const SPECIALS: Record<SpecialPlate, ElementStyle> = {
  shield: { name: 'Schild', icon: '🛡️', color: '#8a5cff', light: '#d6c2ff' },
}

/** Reihenfolge für Auswahl und Anzeige: Natur-Kreis, dann Himmels-Kreis. */
export const ELEMENT_ORDER: readonly Element[] = ['fire', 'earth', 'water', 'light', 'shadow', 'wind']

/** Die zwei Kreise, jeweils in Pfeil-Richtung (jedes schlägt das nächste). */
export const CIRCLES: readonly { name: string; ring: readonly [Element, Element, Element] }[] = [
  { name: 'Natur', ring: ['fire', 'earth', 'water'] },
  { name: 'Himmel', ring: ['light', 'shadow', 'wind'] },
]

export const BEATS: Record<Element, Element> = {
  fire: 'earth', earth: 'water', water: 'fire',
  light: 'shadow', shadow: 'wind', wind: 'light',
}

/** Merksatz, warum das Element gewinnt (wird angezeigt/vorgelesen). */
export const MOTTO: Record<Element, string> = {
  fire: 'Feuer trocknet die Erde aus.',
  earth: 'Erde saugt Wasser auf.',
  water: 'Wasser löscht Feuer.',
  light: 'Licht vertreibt Schatten.',
  shadow: 'Nachts schläft der Wind ein.',
  wind: 'Wind schiebt Wolken vor die Sonne.',
}

export const isElement = (kind: PlateKind): kind is Element => kind in ELEMENTS

/** Farben/Name einer Platte oder eines Elements. */
export const styleOf = (kind: PlateKind): ElementStyle => (isElement(kind) ? ELEMENTS[kind] : SPECIALS[kind])

/** Wer schlägt dieses Element? (Gegenstück zu BEATS) */
export function beatenBy(el: Element): Element {
  return ELEMENT_ORDER.find((x) => BEATS[x] === el) as Element
}

/** Element-Vorteil im Kampf: 0 = a schlägt b, 1 = b schlägt a, null = keiner (gleich oder anderer Kreis). */
export function advantageOf(a: Element, b: Element): 0 | 1 | null {
  if (BEATS[a] === b) return 0
  if (BEATS[b] === a) return 1
  return null
}
