import type { SoundName } from '../../../core/sound'

/**
 * Fähigkeiten der Wesen (Spieldesign § 4.1/§ 4.2): Name, Symbol, Erklärung, Popup-Text – und alle Zahlen als Stellschrauben.
 * Alle wirken von selbst (kein Extra-Knopf). Die Logik steckt in model/abilities.ts.
 */
export type AbilityId =
  | 'mutflamme' | 'glutrempler' | 'schwapp' | 'flummi' | 'superkurve' | 'wurzelfest'
  | 'hopser' | 'boee' | 'zielstrahl' | 'leuchtkrone' | 'buh' | 'platztausch'

export interface AbilityInfo {
  name: string
  icon: string
  /** Wann sie wirkt: Kampf, Physik, Rettung, Stand, Plopp, Hilfe, Team */
  kind: string
  /** kurz, zum Vorlesen (Karte, Team-Wahl) */
  text: string
  /** Popup in der Arena, wenn sie auslöst (≤ 6 Wörter). Bei Wiederholung zeigt die Arena nur Symbol + Name. */
  pop: string
  sound: SoundName
}

export const ABILITIES: Record<AbilityId, AbilityInfo> = {
  mutflamme: { name: 'Mutflamme', icon: '🔥', kind: 'Kampf', text: 'Ploppt es zu einem Gegner auf die Platte, wird es stärker.',
    pop: 'Mutflamme! Extra stark!', sound: 'magic' },
  glutrempler: { name: 'Glutrempler', icon: '💥', kind: 'Physik', text: 'Rollt doppelt so schwer und schubst weit.',
    pop: 'Glutrempler! Rums!', sound: 'place' },
  schwapp: { name: 'Schwapp', icon: '🌊', kind: 'Rettung', text: 'Bleibt es knapp neben einer Platte liegen, schwappt es drauf.',
    pop: 'Schwapp! Doch drauf!', sound: 'whoosh' },
  flummi: { name: 'Flummi', icon: '🎾', kind: 'Physik', text: 'Prallt an der Bande fast ohne zu bremsen ab.',
    pop: 'Flummi! Hüpft weiter!', sound: 'pop' },
  superkurve: { name: 'Superkurve', icon: '↪️', kind: 'Physik', text: 'Der Drall hält viel länger.',
    pop: 'Superkurve! Lange Kurve!', sound: 'surr' },
  wurzelfest: { name: 'Wurzelfest', icon: '🌳', kind: 'Stand', text: 'Steht auf der Platte bombenfest – nichts schubst es weg.',
    pop: 'Wurzelfest! Bleibt stehen!', sound: 'place' },
  hopser: { name: 'Hopser', icon: '⤴️', kind: 'Physik', text: 'Hüpft über die erste Kugel, die es berührt.',
    pop: 'Hopser! Drüber weg!', sound: 'pop' },
  boee: { name: 'Böe', icon: '🌬️', kind: 'Plopp', text: 'Beim Plopp pustet es Gegner in der Nähe weg.',
    pop: 'Böe! Weggepustet!', sound: 'whoosh' },
  zielstrahl: { name: 'Zielstrahl', icon: '🔦', kind: 'Hilfe', text: 'Zeigt die ganze Bahn, auch nach Zusammenstößen.',
    pop: 'Zielstrahl! Ganze Bahn!', sound: 'magic' },
  leuchtkrone: { name: 'Leuchtkrone', icon: '🔆', kind: 'Team', text: 'Steht es auf einer Platte, werden alle eigenen Wesen stärker.',
    pop: 'Leuchtkrone! Team stärker!', sound: 'magic' },
  buh: { name: 'Buh!', icon: '❗', kind: 'Kampf', text: 'Wer gegen es kämpft, erschrickt und wird schwächer.',
    pop: 'Buh! Erschreckt!', sound: 'cuckoo' },
  platztausch: { name: 'Platztausch', icon: '🔄', kind: 'Rettung', text: 'Daneben gelandet? Es tauscht mit einem Gegner auf einer Platte.',
    pop: 'Platztausch! Hui!', sound: 'popBack' },
}

/**
 * Stellschrauben der Wirkung (Welt-cm, Sekunden, cm/s). Zum Ausprobieren hier drehen.
 * Immun gegen Böe und Platztausch: Wurzelfest auf einer Platte (später auch eingefrorene Wesen auf Frost).
 */
export const ABILITY = {
  /** Kampf: + Kraft, wenn Flammo als Zweiter zu einem Gegner auf die Platte ploppt */
  mutflamme: 20,
  /** rollt so viel schwerer (Masse ×) · Popup ab diesem Aufprall (cm/s) */
  glutrempler: { mass: 2.6, popForce: 80 },
  /** Rettung: höchstens so weit neben einer freien Platte (Rand, cm) · so weit rückt es hinein */
  schwapp: { reach: 45, inset: 16 },
  /** Abprall an der Bande (normal: PHYSICS.wallBounce 1.65) · Popup ab diesem Aufprall (cm/s) */
  flummi: { wallBounce: 1.95, popForce: 60 },
  /** Drall-Rest nach 1 s (normal: PHYSICS.spinDecay 0.55) */
  superkurve: { spinDecay: 0.88 },
  /** Popup, wenn eine rollende Kugel mindestens so hart (cm/s) gegen das Wurzel-Wesen stößt */
  wurzelfest: { popForce: 60 },
  /** Sekunden in der Luft über der ersten Kugel */
  hopser: { air: 0.25 },
  /**
   * Plopp: Gegner in diesem Umkreis (cm) werden weggepustet – innen bis push cm/s, am Rand die Hälfte.
   * friction = Bremse des gepusteten Wesens (cm/s²; normal steht ein offenes Wesen mit 900 fast sofort)
   */
  boee: { radius: 90, push: 320, friction: 300 },
  /** Team: + Kraft für alle anderen eigenen Wesen auf dem Feld, solange es auf einer Platte steht */
  leuchtkrone: 20,
  /** Kampf: − Kraft für den Gegner */
  buh: 40,
  /** Rettung: tauscht mit dem nächsten Gegner auf einer Platte, höchstens so weit weg (cm, Mitte zu Mitte) */
  platztausch: { reach: 75 },
}

/**
 * Eule (schlau) bei der Team-Wahl: wie gern sie ein Wesen wegen seiner Fähigkeit nimmt (0–10).
 * Hilfs-Fähigkeiten zählen wenig – sie helfen Kindern, nicht der Rechnung.
 */
export const ABILITY_PICK: Record<AbilityId, number> = {
  mutflamme: 6, glutrempler: 6, schwapp: 7, flummi: 4, superkurve: 5, wurzelfest: 8,
  hopser: 5, boee: 7, zielstrahl: 1, leuchtkrone: 6, buh: 6, platztausch: 8,
}

/** Eule (schlau) beim Wurf: Extra-Punkte für kluge Fähigkeits-Züge (Spieldesign § 8). */
export const ABILITY_JUDGE = {
  /** Gegner per Platztausch zurück in die Hand */
  swapped: 35,
  /** Wurzelfest steht auf einer Platte, neben der ein Gegner lauert (Abstand ≤ near) */
  rootedContested: 15,
  near: 170,
  /** Leuchtkrone liegt, während noch eigene Wesen in der Hand sind */
  crownFirst: 20,
}

/** Fähigkeiten wirken (seit Etappe 3). false = Karten zeigen „bald“. */
export const ABILITIES_ACTIVE = true
