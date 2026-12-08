/**
 * Timing-Tricks: Zeitfenster und Wirkung je Modus. Leicht = breite Fenster (für Emil),
 * Normal = knapper (für Thea). Zeiten in ms, Wucht als Faktor auf die Masse der rollenden Kugel.
 * Güte 0 = normal · 1 = gut · 2 = perfekt.
 */
export type TrickLevel = 'leicht' | 'normal'

export const TRICK_LEVELS: readonly TrickLevel[] = ['leicht', 'normal']

/**
 * Drall-Rad: vor dem Greifen eine von 5 Stufen wählen (bleibt pro Spieler im Match gemerkt, Start = gerade).
 * Wert × drall/10 × THROW.spinScale = Kurve. Plus = zur eigenen rechten Seite.
 */
export const SPIN_STEPS = [-1, -0.5, 0, 0.5, 1] as const
/** Startstufe: gerade */
export const SPIN_START = 2
export const SPIN_NAMES = ['stark links', 'links', 'gerade', 'rechts', 'stark rechts'] as const
/** Wie schnell sich das Wesen in der Arena dreht, bei Stufe ±1 (Umdrehungen pro Sekunde) */
export const SPIN_SHOW_TURNS = 1.6

export const TRICKS = {
  /** Spann-Ring: blitzt im Takt · Loslassen nah am Blitz = Blitzstart (mehr Wucht beim Rollen) */
  start: {
    cycle: { leicht: 1400, normal: 1000 },
    perfect: { leicht: 130, normal: 60 },
    good: { leicht: 260, normal: 140 },
    mass: [1, 1.3, 1.6],
  },
  /** Plopp-Ring: schrumpft auf die Kugel zu · Tipp beim Berühren = Super-Plopp (Plopp-Stern = Extra-Kraft) */
  plopp: {
    ring: { leicht: 1200, normal: 800 },
    perfect: { leicht: 150, normal: 70 },
    good: { leicht: 300, normal: 150 },
    star: [0, 30, 60],
  },
  /** Bahn-Punkte beim Zielen in Sekunden (Infinity = ganze Bahn + Zielkreis) */
  preview: { leicht: Infinity, normal: 1.0 },
} as const

export const LEVEL_NAMES: Record<TrickLevel, string> = { leicht: 'Leicht', normal: 'Normal' }
