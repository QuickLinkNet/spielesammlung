// Eulen für Kakao-Kessel: Noch eine – oder ab in den Kessel?
import { BOT } from '../config/deck.ts'
import { newInBowl, odds } from './rules.ts'
import type { KakaoState, Rng } from './rules.ts'

export type KakaoBot = 'kueken' | 'leicht' | 'schlau'

/** true = noch eine Karte ziehen. Mit leerer Schüssel (nichts Neues) wird immer gezogen. */
export function wantsMore(s: KakaoState, level: KakaoBot, rng: Rng): boolean {
  const risk = newInBowl(s).length
  if (risk === 0) return true
  if (level === 'kueken') return rng() >= BOT.kuekenStop
  if (level === 'leicht') return rng() >= BOT.leichtStop[Math.min(risk, BOT.leichtStop.length) - 1]
  // Schlau: lohnt sich die nächste Karte? Chance auf etwas Neues gegen das, was der Kater mitnähme.
  const { cat, fresh } = odds(s)
  const hurry = s.kettles.some((k, i) => i !== s.turn && k.length >= BOT.schlauHurryAt)
  return fresh > cat * risk * (hurry ? BOT.schlauHurryCaution : BOT.schlauCaution)
}
