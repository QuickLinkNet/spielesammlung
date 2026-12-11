import { LAUNCH } from '../config/arena.ts'
import { DEFAULT_TEAMS } from '../config/creatures.ts'
import { makeBody } from '../model/physics.ts'
import type { Team } from '../model/teams.ts'
import type { MatchState, Rules, Side } from '../model/types.ts'
import type { Dummy, Setup } from './types.ts'

type ArenaSetup = Extract<Setup, { scene: 'arena' }>

/** Dein Übungs-Team (Platz 1 = Anführer). */
export const PRACTICE_TEAM: Team = DEFAULT_TEAMS[0]

/**
 * Teams für die Übungs-Partie: deins + ein Gegner-Team, in dem die Übungs-Gegner vorn stehen
 * (aufgefüllt mit Wesen, die niemand sonst hat – je Seite 3).
 */
export function practiceTeams(setup: ArenaSetup): [Team, Team] {
  const mine = setup.team ?? PRACTICE_TEAM
  const foes = (setup.gegner ?? []).map((d) => d.id)
  const fill = ['wellix', 'mondpfote', 'federsaus', 'strahlhorn', 'huschel', 'glimmi'].filter((id) => !mine.includes(id) && !foes.includes(id))
  return [mine, [...foes, ...fill].slice(0, 3)]
}

/**
 * Übungs-Wesen aufstellen (side 1 = Übungs-Gegner, side 0 = eigene): Wesen steht aufgeploppt mitten auf seiner Platte.
 * Wurde es weggeschubst (zurück in der Hand) oder hat die Platte schon jemand, steht es beim nächsten Aufruf wieder da.
 * Gibt zurück, ob etwas neu aufgestellt wurde.
 */
export function placeDummies(s: MatchState, dummies: readonly Dummy[] = [], side: Side = 1): boolean {
  let changed = false
  dummies.forEach((d) => {
    const unit = s.units[side].find((u) => u.creature.id === d.id)
    const plate = s.plates[d.platte]
    if (!unit || !plate) return
    if (!unit.home && s.bodies.some((b) => b.unit === unit)) return
    if (plate.wonBy !== null) {
      s.score[plate.wonBy] = Math.max(0, s.score[plate.wonBy] - 1)
      plate.wonBy = null
    }
    unit.hp = d.hp ?? unit.hp
    unit.home = false
    const body = makeBody(unit, 0, 0, 0)
    Object.assign(body, { x: plate.x, y: plate.y, vx: 0, vy: 0, open: true, landed: ++s.landings })
    s.bodies.push(body)
    changed = true
  })
  return changed
}

/** Regeln der Übung: Wurf-Zähler nur in der Lektion „Boccia-Finale“. */
export const practiceRules = (setup: ArenaSetup): Rules => ({ throwLimit: setup.finale ?? false })

/**
 * Übungs-Partie herrichten: Gegner und eigene Wesen aufstellen; Boccia-Finale: du hast noch 1 Wurf, die Eule keinen
 * (ohne Wählen: das erste Wesen, das noch in der Hand ist).
 */
export function preparePractice(s: MatchState, setup: ArenaSetup): void {
  placeDummies(s, setup.gegner)
  placeDummies(s, setup.meine, 0)
  if (setup.finale) s.throwsLeft = [1, 0]
  const free = s.units[0].find((u) => u.home)
  if (free && !s.units[0][s.selected[0]]?.home) s.selected[0] = free.slot
}

/**
 * Übung: vor jedem eigenen Zug liegen deine Kugeln wieder in der Hand – das Feld ist frei,
 * keine eigene Kugel versperrt die Platte für den nächsten Versuch.
 */
export function clearMine(s: MatchState): void {
  for (const b of s.bodies.filter((x) => x.unit.side === 0)) {
    s.bodies.splice(s.bodies.indexOf(b), 1)
    b.unit.home = true
  }
}

/** Wo deine Kugel startet (für die Geister-Hand). */
export const MY_LAUNCH = LAUNCH[0]
