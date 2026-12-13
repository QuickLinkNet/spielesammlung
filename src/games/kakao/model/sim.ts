// Simulation zum Tunen des Kartenmixes (config/deck.ts). Nur für Tests/Auswertung.
import { wantsMore } from './bot.ts'
import type { KakaoBot } from './bot.ts'
import { draw, bank, newGame, newInBowl } from './rules.ts'
import type { Rng } from './rules.ts'

/** Ein Kind spielt wie "stopp nach n neuen Zutaten" (n = 1…3, zufällig je Zug wäre auch denkbar). */
export type SimPlayer = KakaoBot | { stopAfter: number }

export function mulberry(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface SimResult { winner: number; turns: number; draws: number; cats: number }

export function playOut(players: SimPlayer[], rng: Rng, start = 0): SimResult {
  let s = newGame(players.length, rng, start)
  let turns = 0, draws = 0, cats = 0
  while (s.winner === null && turns < 2000) {
    const p = players[s.turn]
    const more = s.bowl.length === 0 || (typeof p === 'string' ? wantsMore(s, p, rng) : newInBowl(s).length < p.stopAfter)
    if (more) {
      s = draw(s, rng)
      draws++
      if (s.last?.kind === 'kater') { cats++; turns++ }
    } else {
      s = bank(s)
      turns++
    }
  }
  return { winner: s.winner ?? -1, turns, draws, cats }
}

export interface SimStats { winRate: number[]; avgTurns: number; avgDraws: number; catPerDraw: number }

/** Viele Partien, Startspieler reihum. */
export function simulate(players: SimPlayer[], games: number, seed = 1): SimStats {
  const rng = mulberry(seed)
  const wins = players.map(() => 0)
  let turns = 0, draws = 0, cats = 0
  for (let g = 0; g < games; g++) {
    const r = playOut(players, rng, g % players.length)
    if (r.winner >= 0) wins[r.winner]++
    turns += r.turns; draws += r.draws; cats += r.cats
  }
  return { winRate: wins.map((w) => w / games), avgTurns: turns / games, avgDraws: draws / games, catPerDraw: cats / draws }
}
