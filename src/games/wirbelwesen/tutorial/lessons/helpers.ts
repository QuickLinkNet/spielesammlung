import type { AbilityId } from '../../config/abilities.ts'
import type { TutorialEvent } from '../types.ts'

/**
 * Kleine Prüf-Bausteine für Lektionen: „hat das Kind (Seite 0) gerade …?“
 * Neue Lektionen dürfen sie frei kombinieren.
 */
export const grabbed = (e: TutorialEvent) => e.type === 'grab' && e.side === 0
export const threw = (e: TutorialEvent) => e.type === 'throw' && e.side === 0
export const putBack = (e: TutorialEvent) => e.type === 'putBack' && e.side === 0
/** Kugel lag daneben (zurück in die Hand) */
export const missed = (e: TutorialEvent) => e.type === 'miss' && e.unit.side === 0
/** Kugel liegt auf einer Platte, der Plopp-Ring startet */
export const ringStarted = (e: TutorialEvent) => e.type === 'ring' && e.side === 0
export const plopped = (e: TutorialEvent) => e.type === 'plopp' && e.body.unit.side === 0
export const plateWonByMe = (e: TutorialEvent) => e.type === 'plateWon' && e.side === 0
/** Eine eigene Fähigkeit hat ausgelöst (Driver-Ereignis `ability`) */
export const abilityFired = (id: AbilityId) => (e: TutorialEvent) => e.type === 'ability' && e.side === 0 && e.ability === id
