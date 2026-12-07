// Wunderinsel-Katalog: Böden, Dinge, Werkzeuge und Tiere. Rein, ohne Imports (Node-Tests).

export type GroundId = 'gras' | 'sand' | 'wasser'
export type ItemId = 'baum' | 'tanne' | 'blume' | 'pilz' | 'moehre' | 'haus' | 'laterne' | 'stein'
export type ToolId = GroundId | ItemId | 'schaufel'
export type Kind = GroundId | ItemId

export interface Tool {
  id: ToolId
  emoji: string
  label: string
}

export const TOOLS: Tool[] = [
  { id: 'gras', emoji: '🟩', label: 'Wiese' },
  { id: 'sand', emoji: '🏖️', label: 'Sand' },
  { id: 'wasser', emoji: '💧', label: 'Wasser' },
  { id: 'baum', emoji: '🌳', label: 'Baum' },
  { id: 'tanne', emoji: '🌲', label: 'Tanne' },
  { id: 'blume', emoji: '🌷', label: 'Blume' },
  { id: 'pilz', emoji: '🍄', label: 'Pilz' },
  { id: 'moehre', emoji: '🥕', label: 'Möhren' },
  { id: 'haus', emoji: '🏠', label: 'Haus' },
  { id: 'laterne', emoji: '🏮', label: 'Laterne' },
  { id: 'stein', emoji: '🪨', label: 'Stein' },
  { id: 'schaufel', emoji: '🧹', label: 'Wegräumen' },
]

export const GROUNDS: GroundId[] = ['gras', 'sand', 'wasser']
export const ITEMS: ItemId[] = ['baum', 'tanne', 'blume', 'pilz', 'moehre', 'haus', 'laterne', 'stein']

/** Darüber kann ein Tier nicht laufen. */
export const BLOCKING: ItemId[] = ['baum', 'tanne', 'haus', 'stein']

export const toolOf = (id: ToolId): Tool => TOOLS.find((t) => t.id === id) ?? TOOLS[0]
export const isGround = (id: string): id is GroundId => (GROUNDS as string[]).includes(id)
export const isItem = (id: string): id is ItemId => (ITEMS as string[]).includes(id)

/** Wo sich ein Tier bewegt. */
export type Habitat = 'land' | 'wasser' | 'luft' | 'hochsitz'

export interface Need {
  /** Boden/Ding – oder 'vielfalt' = Anzahl verschiedener Sorten auf der Insel */
  what: Kind | 'vielfalt'
  n: number
}

export interface Creature {
  id: string
  emoji: string
  name: string
  /** mit Artikel, für Sätze: "Der Hase" */
  title: string
  habitat: Habitat
  needs: Need[]
}

const c = (id: string, emoji: string, name: string, title: string, habitat: Habitat, ...needs: [Need['what'], number][]): Creature =>
  ({ id, emoji, name, title, habitat, needs: needs.map(([what, n]) => ({ what, n })) })

/** Reihenfolge = Reihenfolge der Wünsche (leicht → schwer). */
export const CREATURES: Creature[] = [
  c('hase', '🐰', 'Hase', 'Der Hase', 'land', ['moehre', 1]),
  c('biene', '🐝', 'Biene', 'Die Biene', 'luft', ['blume', 3]),
  c('ente', '🦆', 'Ente', 'Die Ente', 'wasser', ['wasser', 3]),
  c('katze', '🐱', 'Katze', 'Die Katze', 'land', ['haus', 1]),
  c('eichhoernchen', '🐿️', 'Eichhörnchen', 'Das Eichhörnchen', 'land', ['baum', 3]),
  c('igel', '🦔', 'Igel', 'Der Igel', 'land', ['pilz', 2]),
  c('frosch', '🐸', 'Frosch', 'Der Frosch', 'land', ['wasser', 2], ['stein', 2]),
  c('schildkroete', '🐢', 'Schildkröte', 'Die Schildkröte', 'land', ['sand', 4], ['wasser', 2]),
  c('eule', '🦉', 'Eule', 'Die Eule', 'hochsitz', ['tanne', 2], ['laterne', 1]),
  c('hund', '🐶', 'Hund', 'Der Hund', 'land', ['haus', 2]),
  c('marienkaefer', '🐞', 'Marienkäfer', 'Der Marienkäfer', 'luft', ['blume', 4], ['baum', 2]),
  c('schmetterling', '🦋', 'Schmetterling', 'Der Schmetterling', 'luft', ['blume', 6]),
  c('krabbe', '🦀', 'Krabbe', 'Die Krabbe', 'land', ['sand', 8]),
  c('fisch', '🐟', 'Fisch', 'Der Fisch', 'wasser', ['wasser', 8]),
  c('baer', '🐻', 'Bär', 'Der Bär', 'land', ['tanne', 5]),
  c('einhorn', '🦄', 'Einhorn', 'Das Einhorn', 'land', ['vielfalt', 10]),
]

export const findCreature = (id: string): Creature | undefined => CREATURES.find((x) => x.id === id)

/** Symbol für eine Bedingung in der Wunsch-Karte. */
export function needEmoji(what: Need['what']): string {
  return what === 'vielfalt' ? '🌈' : toolOf(what).emoji
}

/** "drei Blumen" – zum Vorlesen. */
const NUMBERS = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn']
const PLURAL: Record<Need['what'], [string, string]> = {
  gras: ['Wiese', 'Wiesen'], sand: ['Sandfeld', 'Sandfelder'], wasser: ['Wasserfeld', 'Wasserfelder'],
  baum: ['Baum', 'Bäume'], tanne: ['Tanne', 'Tannen'], blume: ['Blume', 'Blumen'], pilz: ['Pilz', 'Pilze'],
  moehre: ['Möhrenbeet', 'Möhrenbeete'], haus: ['Haus', 'Häuser'], laterne: ['Laterne', 'Laternen'],
  stein: ['Stein', 'Steine'], vielfalt: ['Sorte', 'verschiedene Sachen'],
}
const FEMININE = new Set(['Wiese', 'Tanne', 'Blume', 'Laterne', 'Sorte'])

export function needWords({ what, n }: Need): string {
  const [one, many] = PLURAL[what]
  if (n === 1) return `${FEMININE.has(one) ? 'eine' : 'ein'} ${one}`
  return `${NUMBERS[n] ?? n} ${many}`
}

export const wishSentence = (wish: Creature): string =>
  `${wish.title} wünscht sich ${wish.needs.map(needWords).join(' und ')}.`
