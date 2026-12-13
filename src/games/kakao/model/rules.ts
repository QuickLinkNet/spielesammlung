// Kakao-Kessel: Zieh-oder-Stopp. Rein und testbar – dieselben Regeln wie api/src/Games/KakaoEngine.php.
import { COPIES, INGREDIENTS, KATERS } from '../config/deck.ts'
import type { Card, Ingredient } from '../config/deck.ts'

export type Rng = () => number

export type DrawKind = 'neu' | 'doppelt' | 'kater' | 'kessel' | 'sieg'

/** Was zuletzt passiert ist – daraus macht die Oberfläche Animation, Ton und Stimme. */
export interface KakaoEvent {
  seat: number
  kind: DrawKind
  /** Gezogene Karte (bei kessel/sieg: null bzw. die letzte Karte) */
  card: Card | null
  /** Beim Kater: die verlorenen Karten der Schüssel */
  lost?: Card[]
  /** Neu im Kessel (bei kessel/sieg) */
  added?: Ingredient[]
  /** Stapel wurde neu gemischt */
  shuffled?: boolean
}

export interface KakaoState {
  /** Nachziehstapel, oberste Karte = letzte */
  stack: Card[]
  discard: Card[]
  /** Fest Gesammeltes je Sitz (Reihenfolge wie INGREDIENTS) */
  kettles: Ingredient[][]
  /** Gezogene Karten dieser Runde */
  bowl: Card[]
  turn: number
  winner: number | null
  moves: number
  last: KakaoEvent | null
}

export const ALL: Ingredient[] = INGREDIENTS.map((i) => i.id)

export function fullDeck(): Card[] {
  return [...ALL.flatMap((id) => Array<Card>(COPIES).fill(id)), ...Array<Card>(KATERS).fill('kater')]
}

export function shuffle<T>(list: T[], rng: Rng): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function newGame(players: number, rng: Rng, start = 0): KakaoState {
  return { stack: shuffle(fullDeck(), rng), discard: [], kettles: Array.from({ length: players }, () => []), bowl: [], turn: start % players, winner: null, moves: 0, last: null }
}

const sortIngredients = (list: Ingredient[]) => ALL.filter((id) => list.includes(id))

/** Zutaten in der Schüssel, die noch nicht im Kessel sind (ohne Doppelte). */
export function newInBowl(s: KakaoState): Ingredient[] {
  const kettle = s.kettles[s.turn]
  return sortIngredients(s.bowl.filter((c): c is Ingredient => c !== 'kater' && !kettle.includes(c)))
}

/** Was fehlt dem Spieler am Zug noch – weder im Kessel noch in der Schüssel? */
export function missing(s: KakaoState): Ingredient[] {
  const have = new Set<Card>([...s.kettles[s.turn], ...s.bowl])
  return ALL.filter((id) => !have.has(id))
}

const nextTurn = (s: KakaoState) => (s.turn + 1) % s.kettles.length

/** Eine Karte ziehen. Kater = Schüssel weg, Zug vorbei. Alle 5 beisammen = gleich in den Kessel und gewonnen. */
export function draw(s: KakaoState, rng: Rng): KakaoState {
  if (s.winner !== null) return s
  let stack = s.stack
  let discard = s.discard
  let shuffled = false
  if (stack.length === 0) {
    if (discard.length === 0) return bank(s)
    stack = shuffle(discard, rng)
    discard = []
    shuffled = true
  }
  const card = stack[stack.length - 1]
  stack = stack.slice(0, -1)
  const base = { ...s, stack, discard, moves: s.moves + 1 }
  if (card === 'kater') {
    return { ...base, discard: [...discard, ...s.bowl, card], bowl: [], turn: nextTurn(s), last: { seat: s.turn, kind: 'kater', card, lost: s.bowl, shuffled } }
  }
  const fresh = !s.kettles[s.turn].includes(card) && !s.bowl.includes(card)
  const next: KakaoState = { ...base, bowl: [...s.bowl, card], last: { seat: s.turn, kind: fresh ? 'neu' : 'doppelt', card, shuffled } }
  if (missing(next).length === 0) {
    const done = bank(next)
    return { ...done, turn: s.turn, winner: s.turn, last: { ...done.last!, kind: 'sieg', card, shuffled } }
  }
  return next
}

/** „Ab in den Kessel!“ – Neues bleibt fest, Doppelte gehen auf die Ablage. */
export function bank(s: KakaoState): KakaoState {
  if (s.winner !== null || s.bowl.length === 0) return s
  const added = newInBowl(s)
  const kettles = s.kettles.map((k, i) => (i === s.turn ? sortIngredients([...k, ...added]) : k))
  const won = kettles[s.turn].length === ALL.length
  return {
    ...s, kettles, bowl: [], discard: [...s.discard, ...s.bowl], moves: s.moves + 1,
    turn: won ? s.turn : nextTurn(s), winner: won ? s.turn : null,
    last: { seat: s.turn, kind: won ? 'sieg' : 'kessel', card: null, added },
  }
}

/** Wie viele Kater / fehlende Zutaten liegen noch im (bzw. nach dem Mischen im) Stapel? */
export function odds(s: KakaoState): { cat: number; fresh: number } {
  const pile = s.stack.length ? s.stack : s.discard
  if (!pile.length) return { cat: 0, fresh: 0 }
  const need = new Set<Card>(missing(s))
  return { cat: pile.filter((c) => c === 'kater').length / pile.length, fresh: pile.filter((c) => need.has(c)).length / pile.length }
}
