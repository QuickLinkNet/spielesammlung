/**
 * Fähigkeiten der Wesen – heute nur Name, Symbol und Erklärung für Karten und Team-Wahl.
 * Die Wirkung (Zahlen) kommt in Etappe 3 dazu (Spieldesign § 4.1/§ 9: ABILITY-Werte).
 */
export type AbilityId =
  | 'mutflamme' | 'glutrempler' | 'schwapp' | 'flummi' | 'superkurve' | 'wurzelfest'
  | 'hopser' | 'boee' | 'zielstrahl' | 'leuchtkrone' | 'buh' | 'platztausch'

export interface AbilityInfo {
  name: string
  icon: string
  /** Wann sie wirkt: Kampf, Physik, Rettung, Stand, Plopp, Hilfe, Team */
  kind: string
  /** kurz, zum Vorlesen */
  text: string
}

export const ABILITIES: Record<AbilityId, AbilityInfo> = {
  mutflamme: { name: 'Mutflamme', icon: '🔥', kind: 'Kampf', text: 'Ploppt es zu einem Gegner auf die Platte, wird es stärker.' },
  glutrempler: { name: 'Glutrempler', icon: '💥', kind: 'Physik', text: 'Rollt doppelt so schwer und schubst weit.' },
  schwapp: { name: 'Schwapp', icon: '🌊', kind: 'Rettung', text: 'Bleibt es knapp neben einer Platte liegen, schwappt es drauf.' },
  flummi: { name: 'Flummi', icon: '🎾', kind: 'Physik', text: 'Prallt an der Bande fast ohne zu bremsen ab.' },
  superkurve: { name: 'Superkurve', icon: '↪️', kind: 'Physik', text: 'Der Drall hält viel länger.' },
  wurzelfest: { name: 'Wurzelfest', icon: '🌳', kind: 'Stand', text: 'Steht auf der Platte bombenfest – nichts schubst es weg.' },
  hopser: { name: 'Hopser', icon: '⤴️', kind: 'Physik', text: 'Hüpft über die erste Kugel, die es berührt.' },
  boee: { name: 'Böe', icon: '🌬️', kind: 'Plopp', text: 'Beim Plopp pustet es Gegner in der Nähe weg.' },
  zielstrahl: { name: 'Zielstrahl', icon: '🔦', kind: 'Hilfe', text: 'Zeigt die ganze Bahn, auch nach Zusammenstößen.' },
  leuchtkrone: { name: 'Leuchtkrone', icon: '🔆', kind: 'Team', text: 'Steht es auf einer Platte, werden alle eigenen Wesen stärker.' },
  buh: { name: 'Buh!', icon: '❗', kind: 'Kampf', text: 'Wer gegen es kämpft, erschrickt und wird schwächer.' },
  platztausch: { name: 'Platztausch', icon: '🔄', kind: 'Rettung', text: 'Daneben gelandet? Es tauscht mit einem Gegner auf einer Platte.' },
}

/** Fähigkeiten wirken erst ab Etappe 3 – bis dahin zeigt die Karte „bald“. */
export const ABILITIES_ACTIVE = false
