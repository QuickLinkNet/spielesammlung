import { useEffect, useRef, useState } from 'react'
import type { User } from '../core/types'
import { giveStickers } from './give'
import type { StickerGift } from './give'
import type { RoundAward } from './award'
import { StickerGifts } from './StickerGifts'

interface Props {
  gameId: string
  awards: RoundAward[]
  users: User[]
}

/**
 * Für Spiele ohne LevelGame (Memory): erst auf dem Ergebnis-Bildschirm einbauen –
 * gibt beim Erscheinen genau einmal Sticker. Neue Runde = neu eingebaut = neue Sticker.
 */
export function RoundStickers({ gameId, awards, users }: Props) {
  const [gifts, setGifts] = useState<StickerGift[] | null>(null)
  const given = useRef(false)
  useEffect(() => {
    if (given.current) return
    given.current = true
    giveStickers(gameId, awards)
      .then(setGifts)
      .catch(() => setGifts([]))
  }, [gameId, awards])
  return <StickerGifts gifts={gifts} users={users} />
}
