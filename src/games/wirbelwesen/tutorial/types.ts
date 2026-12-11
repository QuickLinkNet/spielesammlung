import type { DriverEvent, TeamEvent } from '../play/driver.ts'
import type { Team } from '../model/teams.ts'
import type { MatchState } from '../model/types.ts'

/**
 * Übungswiese: Bausteine einer Lektion. Eine Lektion ist reine Daten (lessons/*.ts),
 * der Ablauf steckt in runner.ts, die Anzeige in components/.
 */

/** Was das Kind tun soll – die Geister-Hand macht es vor. */
export type Gesture =
  /** Finger aufs Feld, zurückziehen, loslassen (Wurf nach oben) */
  | 'ziehen'
  /** ziehen, halten (Spann-Ring), loslassen */
  | 'halten'
  /** zurückziehen und wieder zum Startpunkt schieben */
  | 'zurueck'
  /** antippen (Ziel siehe Highlight) */
  | 'tippen'

/**
 * Was hervorgehoben wird (Puls-Ring, Rest abgedunkelt).
 * feld = Arena · rad = Drall-Rad · wesen = Wesen-Leiste · kugel = deine geworfene Kugel · platte = Kraftplatte (Index in PLATES) ·
 * karten / plaetze / los = Team-Wahl
 */
export type Target =
  | 'feld' | 'rad' | 'wesen' | 'kugel' | 'karten' | 'plaetze' | 'los'
  | { platte: number }

/** Alles, worauf ein Schritt warten kann: echte Ereignisse aus Partie und Team-Wahl. */
export type TutorialEvent = DriverEvent | TeamEvent

/** Was ein Schritt beim Prüfen sehen darf: Partie (Arena) oder Team (Team-Wahl), je nach Lektion. */
export interface StepContext {
  state: MatchState | null
  team: Team | null
}

export interface Step {
  /** kurzer Satz (≤ 8 Wörter), wird vorgelesen */
  sagen: string
  zeigen?: Gesture
  hervorheben?: Target
  /** Weiter geht es nur, wenn das echte Ereignis kommt. */
  bis: (e: TutorialEvent, ctx: StepContext) => boolean
  /** freundlicher Tipp nach 2 Fehlversuchen oder ~8 s Pause */
  tipp: string
  /** zählt als Fehlversuch (Schritt bleibt) */
  fehler?: (e: TutorialEvent, ctx: StepContext) => boolean
  /** zurück zum vorigen Schritt (zählt auch als Fehlversuch), z. B. Wesen zurückgelegt statt geworfen */
  zurueck?: (e: TutorialEvent, ctx: StepContext) => boolean
}

/** Ein Wesen (Übungs-Gegner oder eigenes), das schon aufgeploppt auf einer Platte steht. hp = Herzen (weniger = müde = schwächer). */
export interface Dummy {
  id: string
  platte: number
  hp?: number
}

export type Setup =
  | {
    scene: 'arena'
    /** dein Team (Platz 1 = Anführer) – Standard: Flammo, Blattzahn, Blubbo */
    team?: Team
    /** Übungs-Gegner auf Platten (stehen wieder da, wenn sie weggeschubst wurden) */
    gegner?: Dummy[]
    /** eigene Wesen, die schon auf Platten stehen (Lektion „Boccia-Finale“) */
    meine?: Dummy[]
    /** Boccia-Finale: Wurf-Zähler an, du hast noch 1 Wurf, die Eule keinen – danach Gong und Auszählen. Sonst ist der Wurf-Zähler aus */
    finale?: boolean
    /** Hilfen einblenden: Kampf-Orakel, „Tipp!“, „Ziel: 3 Platten“ – erst, wenn die Lektion sie braucht (Standard aus) */
    hilfen?: boolean
  }
  | { scene: 'team' }

export interface Lesson {
  /** stabil – darunter wird der Stern gespeichert */
  id: string
  titel: string
  icon: string
  /** Begrüßung der Trainer-Figur (vorgelesen) */
  intro: string
  /** Lob am Ende */
  lob: string
  setup: Setup
  schritte: Step[]
}
