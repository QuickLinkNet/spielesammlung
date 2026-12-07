// Was ein Gerät während der Animation zeigt – rein und testbar.
import { STARS } from '../model/race.ts'
import type { Positions } from '../model/race.ts'
import type { RaceMove } from './types.ts'

export interface Hop { move: RaceMove; step: number }

/**
 * Der Server schickt schon das Ergebnis. Während des Hüpfens steht die Figur auf dem Zwischenfeld,
 * und wer gleich rausfliegt, steht noch auf dem Zielfeld.
 */
export function shownPositions(pos: Positions, hop: Hop | null): Positions {
  if (!hop) return pos
  const { move, step } = hop
  return pos.map((figs, p) => figs.map((f, i) => {
    if (p === move.player && i === move.fig) return move.from + step
    return move.hits.some(([hp, hi]) => hp === p && hi === i) ? move.to : f
  }))
}

interface NoteInput {
  phase: 'roll' | 'choose'
  roll: number | null
  last: RaceMove | null
  finished: boolean
  /** Sitz, der dran ist (bzw. gewonnen hat) */
  seat: number
  mine: boolean
  names: string[]
  meSeat: number
}

/** Ein Satz unter dem Würfel – für alle Geräte passend formuliert. */
export function raceNote({ phase, roll, last, finished, seat, mine, names, meSeat }: NoteInput): string {
  const who = (p: number) => (p === meSeat ? 'dich' : names[p])
  const hit = last?.hits.length
    ? `💥 ${last.player === meSeat ? 'Du wirfst' : `${names[last.player]} wirft`} ${last.hits.map(([p]) => who(p)).join(' und ')} raus! `
    : ''
  if (finished) return `${hit}🏆 ${mine ? 'Du bist' : `${names[seat]} ist`} im Ziel!`
  const again = last?.again && last.player === seat ? (STARS.includes(last.to) ? '⭐ Stern' : '🎲 Sechs') : null
  if (phase === 'choose') return mine ? `${roll} – welche Figur soll laufen?` : `${names[seat]} hat eine ${roll} – welche Figur?`
  if (again) return `${hit}${again} – ${mine ? 'du darfst' : `${names[seat]} darf`} nochmal!`
  return `${hit}${mine ? 'Tippe auf den Würfel!' : `${names[seat]} würfelt …`}`
}
