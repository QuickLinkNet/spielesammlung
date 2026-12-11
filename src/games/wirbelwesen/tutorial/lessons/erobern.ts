import type { Lesson } from '../types.ts'
import { missed } from './helpers.ts'
import { NEAR_PLATE } from './platte.ts'

/** Du hältst eine Platte (Zugende allein darauf) – Halt-Ring und Fahne sind zu sehen. */
const holding = (e: { type: string; side?: number }) => e.type === 'hold' && e.side === 0

/**
 * 10 · Erobern: allein auf einer Platte landen, die Eule wirft daneben – „EROBERT!“.
 * Hier ist Erobern an (setup.erobern), die Übungs-Eule wirft sichtbar daneben.
 */
export const erobern: Lesson = {
  id: 'erobern',
  titel: 'Erobern',
  icon: '🚩',
  intro: 'Steh allein auf einer Platte. Halt durch, dann gehört sie dir!',
  lob: 'EROBERT! Die Platte gehört dir!',
  setup: { scene: 'arena', erobern: true, hilfen: true },
  schritte: [
    {
      sagen: 'Roll auf eine leere Platte!', zeigen: 'ziehen', hervorheben: { platte: NEAR_PLATE },
      bis: holding,
      fehler: missed,
      tipp: 'Nach rechts unten ziehen – bleib auf der Platte stehen.',
    },
    {
      sagen: 'Deine Fahne! Jetzt halt durch!',
      bis: (e) => e.type === 'conquer' && e.side === 0,
      // Eule hat dich doch runtergeschubst: nochmal auf die Platte
      zurueck: (e) => e.type === 'turn' && e.side === 0,
      tipp: 'Warte – die Eule wirft gleich.',
    },
  ],
}
