import { useCallback, useEffect, useReducer, useRef } from 'react'
import { shuffle } from '../../../core/random'
import type { MemoryCard, MemoryView } from './types'

export const SHOW_MATCH_MS = 600
export const SHOW_MISS_MS = 1200

interface State {
  cards: { face: string; matchedBy: number | null }[]
  open: number[]
  turn: number
  moves: number
}

type Action = { type: 'flip'; index: number } | { type: 'resolve'; playerIds: number[] }

function init({ faces, pairs }: { faces: string[]; pairs: number }): State {
  const picked = shuffle(faces).slice(0, pairs)
  return { cards: shuffle([...picked, ...picked]).map((face) => ({ face, matchedBy: null })), open: [], turn: 0, moves: 0 }
}

function reducer(s: State, a: Action): State {
  if (a.type === 'flip') {
    const c = s.cards[a.index]
    if (!c || c.matchedBy !== null || s.open.length >= 2 || s.open.includes(a.index)) return s
    const open = [...s.open, a.index]
    return { ...s, open, moves: open.length === 2 ? s.moves + 1 : s.moves }
  }
  if (s.open.length !== 2) return s
  const [x, y] = s.open
  if (s.cards[x].face === s.cards[y].face) {
    const owner = a.playerIds[s.turn]
    return { ...s, open: [], cards: s.cards.map((c, i) => (i === x || i === y ? { ...c, matchedBy: owner } : c)) }
  }
  return { ...s, open: [], turn: (s.turn + 1) % a.playerIds.length }
}

/** Memory am selben Gerät: 1–4 Spieler wechseln sich ab; wer ein Paar findet, ist nochmal dran. */
export function useLocalMemory(faces: string[], pairs: number, playerIds: number[]): MemoryView & { flip: (i: number) => void } {
  const [state, dispatch] = useReducer(reducer, { faces, pairs }, init)
  const ids = useRef(playerIds)

  // Zwei offene Karten: kurz zeigen, dann auflösen.
  useEffect(() => {
    if (state.open.length !== 2) return
    const [x, y] = state.open
    const match = state.cards[x].face === state.cards[y].face
    const timer = window.setTimeout(() => dispatch({ type: 'resolve', playerIds: ids.current }), match ? SHOW_MATCH_MS : SHOW_MISS_MS)
    return () => window.clearTimeout(timer)
  }, [state.open, state.cards])

  const flip = useCallback((index: number) => dispatch({ type: 'flip', index }), [])

  const scores: Record<number, number> = {}
  for (const id of playerIds) scores[id] = state.cards.filter((c) => c.matchedBy === id).length / 2

  return {
    cards: state.cards as MemoryCard[],
    open: state.open,
    turnUserId: playerIds[state.turn],
    moves: state.moves,
    scores,
    finished: state.cards.every((c) => c.matchedBy !== null),
    flip,
  }
}
