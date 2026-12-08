import type { Lesson } from '../types.ts'
import { missed, plopped, ringStarted } from './helpers.ts'

/** Mittlere Platte – gerade nach oben werfen. */
const MIDDLE = 2

/** 6 · Super-Plopp: tippen, wenn der Plopp-Ring die Kugel berührt (Güte ≥ 1). */
export const superPlopp: Lesson = {
  id: 'super-plopp',
  titel: 'Super-Plopp',
  icon: '⭐',
  intro: 'Tipp im richtigen Moment – dann gibt es einen Stern!',
  lob: 'Super-Plopp! Ein Stern für dich!',
  setup: { scene: 'arena' },
  schritte: [
    {
      sagen: 'Wirf auf eine Platte!', zeigen: 'ziehen', hervorheben: { platte: MIDDLE },
      bis: ringStarted, fehler: missed,
      tipp: 'Gerade nach unten ziehen – dann rollt es hoch.',
    },
    {
      sagen: 'Tipp, wenn der Ring die Kugel berührt!', zeigen: 'tippen', hervorheben: 'kugel',
      bis: (e) => plopped(e) && e.type === 'plopp' && e.grade >= 1,
      zurueck: (e) => plopped(e) && e.type === 'plopp' && e.grade === 0,
      tipp: 'Der Ring wird kleiner – tipp, wenn er die Kugel trifft.',
    },
  ],
}
