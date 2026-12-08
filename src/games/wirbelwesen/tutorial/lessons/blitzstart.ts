import type { Lesson } from '../types.ts'
import { grabbed, putBack, threw } from './helpers.ts'

/** 5 · Blitzstart: beim Blitz des Spann-Rings loslassen (Güte ≥ 1). */
export const blitzstart: Lesson = {
  id: 'blitzstart',
  titel: 'Blitzstart',
  icon: '⚡',
  intro: 'Beim Blitz loslassen – dann saust es los!',
  lob: 'Blitzstart geschafft!',
  setup: { scene: 'arena' },
  schritte: [
    {
      sagen: 'Zieh zurück und halt fest.', zeigen: 'halten', hervorheben: 'feld',
      bis: grabbed, tipp: 'Finger aufs Feld und ziehen.',
    },
    {
      sagen: 'Festhalten! Siehst du den goldenen Ring?', zeigen: 'halten', hervorheben: 'feld',
      bis: (e) => e.type === 'flash' && e.side === 0,
      zurueck: (e) => threw(e) || putBack(e),
      tipp: 'Nicht loslassen – warte auf den Blitz.',
    },
    {
      sagen: 'Beim nächsten Blitz loslassen!', zeigen: 'halten', hervorheben: 'feld',
      bis: (e) => e.type === 'throw' && e.side === 0 && e.start >= 1,
      zurueck: (e) => threw(e) || putBack(e),
      tipp: 'Der Ring wird klein und blitzt – genau dann los!',
    },
  ],
}
