/**
 * Alle Stellschrauben an einem Ort – zum Ausprobieren mit Thea und Emil hier drehen.
 * Einheiten: Welt-cm, Sekunden, Millisekunden für Abläufe.
 */

/** Kugel-Größen: zu = rollt, offen = Wesen steht (größer + schwerer). */
export const BALL = { closed: 20, open: 28, openMass: 1.6 }

export const PHYSICS = {
  /** feste Rechenschritte pro Sekunde (gleiches Ergebnis auf jedem Gerät) */
  stepsPerSecond: 120,
  /** wie stark Drall die Bahn biegt */
  spinCurve: 430,
  /** Drall-Rest nach 1 s (0.55 = 55 %) */
  spinDecay: 0.55,
  /** ab dieser Geschwindigkeit wirkt Drall */
  spinMinSpeed: 40,
  /** Bremsen pro Sekunde: freier Boden · auf einer Platte · offene Kugel */
  friction: { floor: 240, plate: 620, open: 900 },
  /** darunter bleibt eine Kugel liegen */
  stopSpeed: 8,
  /** Abprall an der Bande (1 = tot, 2 = voll elastisch) */
  wallBounce: 1.65,
  /** Notbremse: spätestens nach so vielen Sekunden liegt alles still (sonst könnte ein Zug hängen) */
  maxRollSeconds: 20,
  /** Abprall Kugel an Kugel (0–1) */
  restitution: 0.82,
}

export const THROW = {
  /** 100 % = sicherer Wurf bis zur oberen Bande, bis 125 % = wilde „Power-Zone“ */
  maxPower: 1.25,
  /** kürzeres Ziehen zählt nicht als Wurf */
  minPower: 0.08,
  /** Zieh-Weg für 100 %: Anteil der kürzeren Seite der Arena-Fläche (Handy wie Tablet gleich gut greifbar) */
  dragShare: 0.32,
  baseSpeed: 110,
  maxSpeed: 470,
  /** + je Tempo-Punkt des Wesens */
  speedPerTempo: 12,
  /** Zusatz-Schub über 100 % */
  overdrive: 1.3,
  /** Drall-Zeiger ganz außen × drall/10 × spinScale */
  spinScale: 1.15,
}

export const SCORING = {
  /** Wesen auf Platte seines Elements */
  plateBonus: 100,
  /** Schild-Platte: wer zuerst da war */
  shieldBonus: 80,
  /** Element schlägt Gegner-Element */
  elementBonus: 80,
  platesToWin: 3,
  hearts: 3,
}

/**
 * Die Eule: wie viele Würfe sie im Kopf probiert, aus wie vielen der besten sie zufällig wählt, wie genau sie wirft.
 * exact = rechnet im Kopf mit derselben Schrittweite wie das Spiel (trifft genauer, braucht doppelt so viel Rechenzeit).
 * start/plopp = Würfel für Blitzstart und Super-Plopp: Chance auf Güte [normal, gut, perfekt].
 * mode = Zeitfenster, nach denen ihr Spann- und Plopp-Ring laufen (zum Zuschauen).
 */
export const OWL = {
  leicht: { tries: 18, pickFromBest: 3, aimNoise: 0.09, powerNoise: 0.12, exact: false,
    start: [0.5, 0.35, 0.15], plopp: [0.5, 0.35, 0.15], mode: 'leicht' },
  schlau: { tries: 40, pickFromBest: 1, aimNoise: 0.035, powerNoise: 0.04, exact: true,
    start: [0.1, 0.4, 0.5], plopp: [0.1, 0.4, 0.5], mode: 'normal' },
} as const
export type OwlLevel = keyof typeof OWL

/** Abläufe in ms (die Pause vor dem Aufploppen ist jetzt der Plopp-Ring, siehe tricks.ts) */
export const TIMING = {
  /** Kampf: Werte zeigen · Sieger leuchtet · Platte vergeben */
  battleSteps: [900, 900, 1600] as const,
  /** Eule denkt nach · zielt sichtbar (mindestens so lange, dann loslassen beim passenden Blitz) */
  owlThink: 900,
  owlAim: 1000,
  /** Hinweis-Zeile oben */
  message: 2200,
}

/**
 * Zeitlupe, wenn es knapp wird: geworfene Kugel langsamer als slowmoBelowSpeed (cm/s) und
 * höchstens slowmoNearCm vom Rand einer freien Platte entfernt. Einmal pro Wurf, höchstens slowmoMaxMs.
 * slowmoReduced = Tempo bei „Bewegung reduzieren“ (dann auch keine Kamerafahrt).
 */
export const SHOW = { slowmo: 0.35, slowmoReduced: 0.6, slowmoMaxMs: 1200, slowmoBelowSpeed: 140, slowmoNearCm: 40 }
