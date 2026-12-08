import { isTeam } from '../model/teams'
import type { Team } from '../model/teams'

/** Letztes Team je Konto merken (localStorage) – für „Wie letztes Mal“ in der Team-Wahl. */
const key = (userId: number) => `spielewelt.wirbelwesen.team.${userId}`

export function loadTeam(userId: number): Team | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key(userId)) ?? 'null')
    return isTeam(value) ? value : null
  } catch {
    return null
  }
}

export function saveTeam(userId: number, team: Team): void {
  try {
    localStorage.setItem(key(userId), JSON.stringify(team))
  } catch {
    // privater Modus: dann eben ohne „Wie letztes Mal“
  }
}
