import { hand } from './match.ts'
import { oracleSign } from './oracle.ts'
import type { OracleSign } from './oracle.ts'
import type { MatchState, Side } from './types.ts'

/** Wert eines Orakel-Schilds für den Tipp: 🟢 gewinnst > 🟡 mit Super-Plopp > Bonus auf leerer Platte > nichts. */
export function tipRank(sign: OracleSign | null): number {
  if (!sign) return 0
  if (sign.kind === 'fight') return sign.verdict === 'win' ? 3 : sign.verdict === 'star' ? 2 : 0
  return sign.kind === 'empty' && sign.bonus ? 1 : 0
}

/**
 * Tipp für Kinder: welches Wesen passt gerade am besten? Gleiche Rechnung wie das Kampf-Orakel –
 * je Wesen der Hand das beste Schild über alle freien Platten; bei Gleichstand gewinnt das vordere Wesen (stabil).
 * null = kein Wesen hat etwas Gutes (dann kein Tipp).
 */
export function tipFor(s: MatchState, side: Side): number | null {
  let best: { rank: number; slot: number } | null = null
  for (const u of hand(s, side)) {
    let rank = 0
    for (const p of s.plates) rank = Math.max(rank, tipRank(oracleSign(s, u, p)))
    if (rank > 0 && (!best || rank > best.rank)) best = { rank, slot: u.slot }
  }
  return best?.slot ?? null
}
