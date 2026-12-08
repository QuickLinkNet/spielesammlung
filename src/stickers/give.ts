import { stickersApi } from '../core/api/endpoints'
import { awardStickers } from './award'
import type { RoundAward } from './award'

export interface StickerGift {
  userId: number
  stickerId: string
  /** erster dieser Art → "Neu!" */
  isNew: boolean
}

/** Rundenende: Sticker auswürfeln, speichern und zum Anzeigen zurückgeben. Ohne Netz: keine Sticker. */
export async function giveStickers(gameId: string, players: RoundAward[]): Promise<StickerGift[]> {
  const owned = await stickersApi.all()
  const gifts = awardStickers(gameId, players, owned)
  if (Object.keys(gifts).length === 0) return []
  await stickersApi.add(gifts)
  return Object.entries(gifts).flatMap(([userId, ids]) =>
    ids.map((stickerId) => ({ userId: Number(userId), stickerId, isNew: !owned[userId]?.[stickerId] })))
}

/** Besonderer Sticker für ein Ziel (z. B. alle Übungen geschafft): nur einmal je Konto. Ohne Netz: keiner. */
export async function giveSpecialSticker(userId: number, stickerId: string): Promise<StickerGift[]> {
  const owned = await stickersApi.all()
  if (owned[String(userId)]?.[stickerId]) return []
  await stickersApi.add({ [userId]: [stickerId] })
  return [{ userId, stickerId, isNew: true }]
}
