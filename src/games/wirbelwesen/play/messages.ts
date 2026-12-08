import { ELEMENTS } from '../config/elements'
import type { Body, MatchEvent, Power, Side } from '../model/types'

/** Wer spielt: Seite 0 wird mit „Du“ angesprochen, Seite 1 mit Namen. */
export type Names = readonly [string, string]

const you = (side: Side, names: Names, du: string, er: string) => (side === 0 ? `Du ${du}` : `${names[1]} ${er}`)

export const startText = (starter: Side, names: Names) => you(starter, names, 'fängst an!', 'fängt an!')

/** Kurzer Hinweis oben in der Arena – oder null, wenn das Ereignis keinen braucht. */
export function eventText(e: MatchEvent, names: Names): string | null {
  switch (e.type) {
    case 'plopp': return `Plopp! ${e.body.unit.creature.name}`
    case 'miss': return e.unit.side === 0 ? 'Daneben – zurück in die Hand' : `${names[1]}: daneben!`
    case 'pushedOut': return `${e.unit.creature.name} wurde rausgeschubst!`
    case 'battle': return `Kampf auf der ${ELEMENTS[e.battle.plate.kind].name}-Platte!`
    case 'plateWon': {
      const tired = e.exhausted ? ` ${e.exhausted.creature.name} ist erschöpft.` : ''
      return `${you(e.side, names, 'holst', 'holt')} die Platte!${tired}`
    }
    case 'recall': return `${you(e.side, names, 'rufst', 'ruft')} alle Wesen zurück`
    default: return null
  }
}

/** Bonus im Kampf in Worten, z. B. „+80 Feuer schlägt Pflanze“. */
export function bonusTexts(power: Power, me: Body, foe: Body): string[] {
  const el = ELEMENTS[me.unit.creature.element].name
  return power.bonuses.map((b) => {
    if (b.kind === 'plate') return `+${b.amount} ${el}-Platte`
    if (b.kind === 'element') return `+${b.amount} ${el} schlägt ${ELEMENTS[foe.unit.creature.element].name}`
    return `+${b.amount} war zuerst da`
  })
}
