import { useCallback, useEffect, useRef, useState } from 'react'
import { shuffle } from '../../core/id'

export interface MemoryCard {
  uid: number
  face: string
  matchedBy: string | null
}

const MATCH_DELAY = 550
const MISS_DELAY = 1200

function buildCards(faces: string[], pairs: number): MemoryCard[] {
  const picked = shuffle(faces).slice(0, pairs)
  return shuffle([...picked, ...picked]).map((face, uid) => ({ uid, face, matchedBy: null }))
}

export function useMemoryGame(faces: string[], pairs: number, playerIds: string[]) {
  const [cards, setCards] = useState(() => buildCards(faces, pairs))
  const [open, setOpen] = useState<number[]>([])
  const [turn, setTurn] = useState(0)
  const [moves, setMoves] = useState(0)
  const busy = useRef(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const flip = useCallback(
    (index: number) => {
      if (busy.current || open.includes(index) || cards[index].matchedBy) return
      if (open.length === 0) {
        setOpen([index])
        return
      }
      const first = open[0]
      setOpen([first, index])
      setMoves((m) => m + 1)
      busy.current = true
      const match = cards[first].face === cards[index].face
      timer.current = window.setTimeout(() => {
        if (match) {
          const owner = playerIds[turn]
          setCards((cs) => cs.map((c, i) => (i === first || i === index ? { ...c, matchedBy: owner } : c)))
        } else {
          setTurn((t) => (t + 1) % playerIds.length)
        }
        setOpen([])
        busy.current = false
      }, match ? MATCH_DELAY : MISS_DELAY)
    },
    [cards, open, playerIds, turn],
  )

  const scores = Object.fromEntries(
    playerIds.map((id) => [id, cards.filter((c) => c.matchedBy === id).length / 2]),
  ) as Record<string, number>

  const finished = cards.every((c) => c.matchedBy)

  return { cards, open, flip, turn, currentPlayerId: playerIds[turn], moves, scores, finished }
}
