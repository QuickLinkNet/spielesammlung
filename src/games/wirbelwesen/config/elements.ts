/** Elemente wie Stein-Schere-Papier: 🔥 schlägt 🌿, 🌿 schlägt 💧, 💧 schlägt 🔥. */
export type Element = 'fire' | 'plant' | 'water'

/** Kraftplatten: ein Element (Bonus für gleiche Wesen) oder Schild (Bonus für wer zuerst da war). */
export type PlateKind = Element | 'shield'

export interface ElementStyle {
  name: string
  icon: string
  /** Hauptfarbe (Kugel, Platte) */
  color: string
  /** helle Farbe (Leuchten, Verlauf) */
  light: string
}

export const ELEMENTS: Record<PlateKind, ElementStyle> = {
  fire: { name: 'Feuer', icon: '🔥', color: '#ff5a36', light: '#ffcf4d' },
  plant: { name: 'Pflanze', icon: '🌿', color: '#2fbf63', light: '#c4f56a' },
  water: { name: 'Wasser', icon: '💧', color: '#2f7dff', light: '#86ecff' },
  shield: { name: 'Schild', icon: '🛡️', color: '#8a5cff', light: '#d6c2ff' },
}

export const BEATS: Record<Element, Element> = { fire: 'plant', plant: 'water', water: 'fire' }
