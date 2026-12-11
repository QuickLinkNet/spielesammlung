import { ELEMENTS, styleOf } from '../config/elements'
import { SPIN_NAMES } from '../config/tricks'
import { starOf } from '../model/tricks'
import type { Body, OverReason, Power, Side } from '../model/types'
import type { DriverEvent } from './driver'

/** Wer spielt: Seite 0 wird mit „Du“ angesprochen, Seite 1 mit Namen. */
export type Names = readonly [string, string]

const you = (side: Side, names: Names, du: string, er: string) => (side === 0 ? `Du ${du}` : `${names[1]} ${er}`)

export const startText = (starter: Side, names: Names) => you(starter, names, 'fängst an!', 'fängt an!')

/** Kurzer Hinweis oben in der Arena – oder null, wenn das Ereignis keinen braucht. */
export function eventText(e: DriverEvent, names: Names): string | null {
  switch (e.type) {
    case 'plopp': {
      const name = e.body.unit.creature.name
      return e.grade > 0 ? `Super-Plopp! ⭐ +${starOf(e.grade)} ${name}` : `Plopp! ${name}`
    }
    case 'miss': return e.unit.side === 0 ? 'Daneben – zurück in die Hand' : `${names[1]}: daneben!`
    case 'pushedOut': return `${e.unit.creature.name} wurde rausgeschubst!`
    case 'battle': return `Kampf auf der ${styleOf(e.battle.plate.kind).name}-Platte!`
    case 'plateWon': {
      const tired = e.exhausted ? ` ${e.exhausted.creature.name} ist erschöpft.` : ''
      return `${you(e.side, names, 'holst', 'holt')} die Platte!${tired}`
    }
    case 'recall': return `${e.unit.creature.name} kommt zurück in die Hand`
    case 'hold': return e.side === 0 ? '🚩 Halt durch! Übersteh einen Zug' : `🚩 ${names[1]} hält – schubs ${e.unit.creature.name} runter!`
    case 'conquer': return `EROBERT! ${you(e.side, names, 'holst', 'holt')} die Platte 🚩`
    case 'pass': return e.side === 0 ? `Keine Würfe mehr – ${names[1]} ist dran` : `${names[1]} hat keine Würfe mehr`
    case 'turn': return calloutText(e.side, e.left, names)
    case 'over': return overReasonText(e.reason)
    case 'ability': return e.ability === 'platztausch' && e.target
      ? `🔄 ${e.unit.creature.name} tauscht mit ${e.target.creature.name}!` : null
    case 'putBack': return 'Zurückgelegt ↩️ – du bist noch dran'
    case 'spinSet': return e.side === 0 ? `Drall: ${SPIN_NAMES[e.step]}` : `${names[1]}: Drall ${SPIN_NAMES[e.step]}`
    default: return null
  }
}

/** Wurf-Zähler: „Noch 3!“ und „Letzter Wurf!“ (sonst nichts). */
export function calloutText(side: Side, left: number | null, names: Names): string | null {
  const text = left === 3 ? 'Noch 3 Würfe!' : left === 1 ? 'Letzter Wurf!' : null
  return text && (side === 0 ? text : `${names[1]}: ${text}`)
}

const TIE: Record<string, string> = {
  field: 'mehr Wesen auf Platten', hearts: 'mehr Herzen', last: 'letzte Platte geholt', start: 'hat nicht angefangen',
}

/** Grund fürs Spielende, z. B. „Schlussgong! 2:1 Platten“ – null bei 3 Platten (das sieht man). */
export function overReasonText(reason: OverReason): string | null {
  if (reason.kind === 'out') return 'Keine Wesen mehr übrig!'
  if (reason.kind !== 'gong') return null
  const tie = reason.tie ? ` – Gleichstand, ${TIE[reason.tie]}` : ''
  return `🔔 Schlussgong! ${reason.score[0]}:${reason.score[1]} Platten${tie}`
}

/** Erklärung für die ersten Würfe einer Partie (n = wie oft schon gezeigt). */
export function hintText(kind: 'grab' | 'ring' | 'turn', n: number): string {
  if (kind === 'turn') return 'Erst Drall wählen 🌀, dann aufs Feld und ziehen'
  if (kind === 'ring') return 'Tippen, wenn der Ring die Kugel trifft ⭐'
  return n === 0 ? 'Loslassen, wenn der Ring blitzt ⚡' : 'Zurück zum Start und loslassen = ablegen ↩️'
}

/** Bonus im Kampf in Worten, z. B. „+80 Feuer schlägt Erde“, „−60 müde“. */
export function bonusTexts(power: Power, me: Body, foe: Body): string[] {
  const el = ELEMENTS[me.unit.creature.element].name
  return power.bonuses.map((b) => {
    if (b.kind === 'plate') return `+${b.amount} ${el}-Platte`
    if (b.kind === 'element') return `+${b.amount} ${el} schlägt ${ELEMENTS[foe.unit.creature.element].name}`
    if (b.kind === 'star') return `+${b.amount} Plopp-Stern ⭐`
    if (b.kind === 'tired') return `−${-b.amount} müde 😴`
    if (b.kind === 'mutflamme') return `+${b.amount} Mutflamme 🔥`
    if (b.kind === 'krone') return `+${b.amount} Leuchtkrone 🔆`
    if (b.kind === 'buh') return `−${-b.amount} Buh! ❗`
    return `+${b.amount} war zuerst da`
  })
}
