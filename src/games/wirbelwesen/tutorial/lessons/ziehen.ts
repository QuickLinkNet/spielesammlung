import type { Lesson } from '../types.ts'
import { grabbed, putBack, threw } from './helpers.ts'

/** 1 · Ziehen & Loslassen: die Schleuder. */
export const ziehen: Lesson = {
  id: 'ziehen',
  titel: 'Ziehen & Loslassen',
  icon: '👆',
  intro: 'Hallo, ich bin Funzel! Wir lernen werfen.',
  lob: 'Du kannst werfen!',
  setup: { scene: 'arena' },
  schritte: [
    {
      sagen: 'Leg den Finger aufs Feld.', zeigen: 'ziehen', hervorheben: 'feld',
      bis: grabbed, tipp: 'Tipp irgendwo auf die Wiese.',
    },
    {
      sagen: 'Zieh nach unten und lass los!', zeigen: 'ziehen', hervorheben: 'feld',
      bis: threw, zurueck: putBack, tipp: 'Weit nach unten ziehen, dann loslassen.',
    },
    {
      sagen: 'Toll! Wirf noch einmal.', zeigen: 'ziehen', hervorheben: 'feld',
      bis: threw, tipp: 'Finger aufs Feld, ziehen, loslassen.',
    },
  ],
}
