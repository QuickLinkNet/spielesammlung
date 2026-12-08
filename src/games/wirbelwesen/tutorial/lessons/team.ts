import { TEAM_SIZE } from '../../config/creatures.ts'
import type { Lesson } from '../types.ts'

/** 8 · Team & Anführer: drei Wesen wählen, einen Anführer bestimmen, los. */
export const team: Lesson = {
  id: 'team',
  titel: 'Team & Anführer',
  icon: '👑',
  intro: 'Jetzt baust du dein eigenes Team!',
  lob: 'Dein Team ist bereit!',
  setup: { scene: 'team' },
  schritte: [
    {
      sagen: 'Tipp ein Wesen an!', zeigen: 'tippen', hervorheben: 'karten',
      bis: (e) => e.type === 'teamPick', tipp: 'Tipp auf eine Karte.',
    },
    {
      sagen: 'Noch zwei Wesen dazu!', zeigen: 'tippen', hervorheben: 'karten',
      bis: (e) => (e.type === 'teamPick' || e.type === 'teamSet') && e.team.length === TEAM_SIZE,
      tipp: 'Tipp noch auf zwei andere Karten.',
    },
    {
      sagen: 'Tipp unten auf Platz 2 – Anführer!', zeigen: 'tippen', hervorheben: 'plaetze',
      bis: (e) => e.type === 'leader',
      fehler: (e) => e.type === 'teamDrop',
      tipp: 'Der Anführer hat die Krone. Tipp auf Platz 2.',
    },
    {
      sagen: 'Fertig? Drück auf Los!', zeigen: 'tippen', hervorheben: 'los',
      bis: (e) => e.type === 'teamsReady', tipp: 'Der grüne Knopf unten rechts.',
    },
  ],
}
