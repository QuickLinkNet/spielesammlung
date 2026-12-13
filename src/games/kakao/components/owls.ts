import { owlUser, withDistinctColors } from '../../sdk/board/seats'
import type { Seat } from '../../sdk/board/seats'

export const TITLE = '🫕 Kakao-Kessel'

/** Aus "gegen die Eule" + Anzahl werden 1–3 Eulen gleicher Stufe (Eule 1, Eule 2 …). */
export function expandOwls(seats: Seat[], owls: number): Seat[] {
  const owl = seats.find((s) => s.bot)
  if (!owl?.bot || owls <= 1) return seats
  const level = owl.bot
  const extra = Array.from({ length: owls }, (_, i): Seat => {
    const u = owlUser(level, i)
    return { user: { ...u, name: `${u.name} ${i + 1}` }, bot: level }
  })
  return withDistinctColors([...seats.filter((s) => !s.bot), ...extra])
}
