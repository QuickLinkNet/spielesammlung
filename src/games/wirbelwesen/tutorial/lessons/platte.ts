import type { Lesson } from '../types.ts'
import { missed, plateWonByMe, plopped } from './helpers.ts'

/** Platte vorn links (deine Element-Platte) – hier steht der Übungs-Gegner. */
export const NEAR_PLATE = 3

/** 4 · Kampf um die Platte: zu einem Gegner auf die Platte rollen → Kräftemessen. */
export const platte: Lesson = {
  id: 'platte',
  titel: 'Kampf um die Platte',
  icon: '🏆',
  intro: 'Pustel steht auf einer Kraftplatte. Hol sie dir!',
  lob: 'Die Platte gehört dir!',
  // Pustel ist müde (1 Herz) – Funzel will, dass du gewinnst.
  setup: { scene: 'arena', gegner: [{ id: 'pustel', platte: NEAR_PLATE, hp: 1 }] },
  schritte: [
    {
      sagen: 'Roll auf die Platte mit Pustel!', zeigen: 'ziehen', hervorheben: { platte: NEAR_PLATE },
      bis: (e) => e.type === 'battle',
      fehler: (e) => missed(e) || (plopped(e) && e.type === 'plopp' && e.plate?.id !== NEAR_PLATE),
      tipp: 'Nach rechts unten ziehen – der Kreis zeigt das Ziel.',
    },
    {
      sagen: 'Kräftemessen! Wer ist stärker?', hervorheben: { platte: NEAR_PLATE },
      bis: plateWonByMe, tipp: 'Gleich ist es so weit …',
    },
  ],
}
