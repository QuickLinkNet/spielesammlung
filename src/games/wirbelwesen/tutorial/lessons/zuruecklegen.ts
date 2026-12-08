import type { Lesson } from '../types.ts'
import { grabbed, threw } from './helpers.ts'

/** 2 · Zurücklegen: doch nicht werfen – der Zug bleibt. */
export const zuruecklegen: Lesson = {
  id: 'zuruecklegen',
  titel: 'Zurücklegen',
  icon: '↩️',
  intro: 'Doch nicht werfen? Das geht!',
  lob: 'Zurücklegen kannst du jetzt!',
  setup: { scene: 'arena' },
  schritte: [
    {
      sagen: 'Zieh das Wesen zurück.', zeigen: 'ziehen', hervorheben: 'feld',
      bis: grabbed, tipp: 'Finger aufs Feld legen.',
    },
    {
      sagen: 'Und jetzt wieder zum Start schieben!', zeigen: 'zurueck', hervorheben: 'feld',
      bis: (e) => e.type === 'putBack' && e.side === 0 && e.pulled,
      fehler: (e) => e.type === 'putBack' && e.side === 0 && !e.pulled,
      zurueck: threw,
      tipp: 'Erst weg ziehen, dann zurück, dann loslassen.',
    },
    {
      sagen: 'Super! Jetzt wirf es richtig.', zeigen: 'ziehen', hervorheben: 'feld',
      bis: threw, tipp: 'Ziehen und loslassen.',
    },
  ],
}
