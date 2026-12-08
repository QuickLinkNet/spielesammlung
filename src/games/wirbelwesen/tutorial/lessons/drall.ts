import { SPIN_START } from '../../config/tricks.ts'
import type { MatchState } from '../../model/types.ts'
import type { Lesson } from '../types.ts'
import { threw } from './helpers.ts'

/** Drall des Wurfs, der `back` Würfe zurückliegt (0 = gerade eben). */
function thrownSpin(state: MatchState | null, back = 0): number {
  const all = state?.throws ?? []
  return all[all.length - 1 - back]?.spin ?? 0
}

/** 3 · Drall-Rad: Stufe einstellen, Kurve sehen – und andersrum. */
export const drall: Lesson = {
  id: 'drall',
  titel: 'Drall-Rad',
  icon: '🌀',
  intro: 'Mit Drall rollt dein Wesen eine Kurve.',
  lob: 'Kurven kannst du jetzt!',
  setup: { scene: 'arena' },
  schritte: [
    {
      sagen: 'Tipp auf einen Pfeil am Rad.', zeigen: 'tippen', hervorheben: 'rad',
      bis: (e) => e.type === 'spinSet' && e.side === 0 && e.step !== SPIN_START,
      tipp: 'Unten am Rad: links oder rechts tippen.',
    },
    {
      sagen: 'Jetzt werfen – schau die Kurve!', zeigen: 'ziehen', hervorheben: 'feld',
      bis: (e) => threw(e) && e.type === 'throw' && e.spin !== 0,
      zurueck: (e) => e.type === 'spinSet' && e.side === 0 && e.step === SPIN_START,
      tipp: 'Ziehen und loslassen. Das Wesen dreht sich.',
    },
    {
      sagen: 'Jetzt andersrum drehen!', zeigen: 'tippen', hervorheben: 'rad',
      bis: (e, { state }) => e.type === 'spinSet' && e.side === 0 && e.spin * thrownSpin(state) < 0,
      tipp: 'Tipp auf die andere Seite vom Rad.',
    },
    {
      sagen: 'Wirf mit der anderen Kurve!', zeigen: 'ziehen', hervorheben: 'feld',
      bis: (e, { state }) => threw(e) && thrownSpin(state) * thrownSpin(state, 1) < 0,
      zurueck: (e, { state }) => e.type === 'spinSet' && e.side === 0 && e.spin * thrownSpin(state) >= 0,
      tipp: 'Ziehen und loslassen – die Kurve geht andersrum.',
    },
  ],
}
