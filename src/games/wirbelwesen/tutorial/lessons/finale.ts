import type { Lesson } from '../types.ts'
import { missed } from './helpers.ts'
import { NEAR_PLATE } from './platte.ts'

/** Platten hinten: links steht schon dein Blubbo, rechts Huschel von der Eule – beide leuchten, es steht 1 : 1. */
export const MY_PLATE = 0
export const OWL_PLATE = 1

/**
 * 10 · Boccia-Finale: Am Ende zählt, wer auf den Platten steht. Du hast noch EINEN Wurf, die Eule keinen mehr:
 * roll auf eine freie Platte → Gong → Auszählen → 2 : 1 gewonnen. Daneben = 1 : 1, Gleichstand → die Eule gewinnt,
 * dann stellt die Übungs-Arena alles neu auf und du versuchst es nochmal.
 */
export const finale: Lesson = {
  id: 'finale',
  titel: 'Boccia-Finale',
  icon: '🔔',
  intro: 'Am Ende zählt, wer auf den Platten steht!',
  lob: 'Gewonnen! Du stehst auf mehr Platten!',
  setup: {
    scene: 'arena', finale: true, hilfen: true,
    gegner: [{ id: 'huschel', platte: OWL_PLATE }],
    meine: [{ id: 'blubbo', platte: MY_PLATE }],
  },
  schritte: [
    {
      sagen: 'Dein letzter Wurf! Roll auf eine freie Platte!', zeigen: 'ziehen', hervorheben: { platte: NEAR_PLATE },
      bis: (e) => e.type === 'over' && e.winner === 0,
      fehler: (e) => missed(e) || (e.type === 'over' && e.winner === 1),
      tipp: 'Nach rechts unten ziehen – bleib auf der Platte.',
    },
    {
      sagen: 'Gong! Jetzt wird gezählt …',
      bis: (e) => e.type === 'finaleDone' && e.winner === 0,
      tipp: 'Schau: Jede leuchtende Platte gibt einen Punkt.',
    },
  ],
}
