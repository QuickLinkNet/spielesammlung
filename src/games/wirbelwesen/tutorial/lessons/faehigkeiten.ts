import type { Lesson } from '../types.ts'
import { abilityFired, missed, plopped } from './helpers.ts'
import { NEAR_PLATE } from './platte.ts'

/** 9 · Fähigkeiten: Federsaus ploppt neben Huschel – die Böe pustet ihn weg. */
export const faehigkeiten: Lesson = {
  id: 'faehigkeiten',
  titel: 'Fähigkeiten',
  icon: '🌬️',
  intro: 'Jedes Wesen kann etwas Besonderes. Federsaus pustet!',
  lob: 'Weggepustet! Du kennst Fähigkeiten!',
  // Federsaus ist Anführer und gleich gewählt; Huschel steht auf der Platte vorn links.
  setup: { scene: 'arena', team: ['federsaus', 'flammo', 'blubbo'], gegner: [{ id: 'huschel', platte: NEAR_PLATE }], hilfen: true },
  schritte: [
    {
      sagen: 'Roll Federsaus zu Huschel!', zeigen: 'ziehen', hervorheben: { platte: NEAR_PLATE },
      bis: abilityFired('boee'),
      fehler: (e) => missed(e) || (plopped(e) && e.type === 'plopp' && e.plate?.id !== NEAR_PLATE),
      tipp: 'Nach rechts unten ziehen – auf Huschels Platte.',
    },
    {
      sagen: 'Böe! Huschel fliegt weg!', hervorheben: { platte: NEAR_PLATE },
      bis: (e) => e.type === 'turn', tipp: 'Schau, wie er rollt …',
    },
  ],
}
