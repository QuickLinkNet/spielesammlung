import type { Lesson } from '../types.ts'
import { missed, plateWonByMe } from './helpers.ts'
import { NEAR_PLATE } from './platte.ts'

/** 7 · Elemente: gegen Moosel (Erde) das richtige Wesen wählen – Feuer schlägt Erde. */
export const elemente: Lesson = {
  id: 'elemente',
  titel: 'Elemente',
  icon: '🔥',
  intro: 'Feuer schlägt Erde. Erde schlägt Wasser. Wasser schlägt Feuer.',
  lob: 'Du kennst die Elemente!',
  // Blubbo (Wasser) ist Anführer und steht vorn – Flammo (Feuer) muss das Kind selbst wählen.
  setup: { scene: 'arena', team: ['blubbo', 'flammo', 'pustel'], gegner: [{ id: 'moosel', platte: NEAR_PLATE }], hilfen: true },
  schritte: [
    {
      sagen: 'Moosel ist Erde. Wer schlägt Erde?', zeigen: 'tippen', hervorheben: 'wesen',
      bis: (e) => e.type === 'select' && e.side === 0 && e.id === 'flammo',
      fehler: (e) => e.type === 'select' && e.side === 0 && e.id !== 'flammo',
      tipp: 'Feuer schlägt Erde! Tipp auf Flammo.',
    },
    {
      sagen: 'Roll Flammo zu Moosel!', zeigen: 'ziehen', hervorheben: { platte: NEAR_PLATE },
      bis: (e) => e.type === 'battle' && e.battle.advantage === 0,
      fehler: (e) => missed(e) || (e.type === 'battle' && e.battle.advantage !== 0),
      zurueck: (e) => e.type === 'select' && e.side === 0 && e.id !== 'flammo',
      tipp: 'Nach rechts unten ziehen – der Kreis zeigt das Ziel.',
    },
    {
      sagen: 'Feuer schlägt Erde – schau!', hervorheben: { platte: NEAR_PLATE },
      bis: plateWonByMe, tipp: 'Gleich ist es so weit …',
    },
  ],
}
