import type { User } from '../../../core/types'

/** Wie gut die Computer-Eule spielt. kueken = noch leichter (nur Spiele, die es anbieten; sonst wie leicht). */
export type BotLevel = 'kueken' | 'leicht' | 'schlau'

const OWL_LOOK: Record<BotLevel, { name: string; avatar: string; color: string }> = {
  kueken: { name: 'Küken-Eule', avatar: '🐣', color: '#f2c200' },
  leicht: { name: 'Eule', avatar: '🦉', color: '#e0a100' },
  schlau: { name: 'Schlaue Eule', avatar: '🦉', color: '#8a5a2b' },
}

/** Ein Platz am Brett: ein Kind (Konto) oder die Eule. */
export interface Seat {
  user: User
  bot: BotLevel | null
}

/** Die Eule tritt als Pseudo-Konto auf (negative ID → nie gespeichert, keine Sticker). */
export function owlUser(level: BotLevel, index = 0): User {
  return {
    id: -1 - index,
    name: OWL_LOOK[level].name,
    role: 'kind',
    avatar: OWL_LOOK[level].avatar,
    color: OWL_LOOK[level].color,
    age: null,
  }
}

export const isHuman = (s: Seat) => s.bot === null

const PALETTE = ['#e5484d', '#3b82f6', '#2fbf8f', '#ffb020', '#9b6bff', '#ff6b9a', '#14b8c4']

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', '').slice(0, 6).padEnd(6, '0'), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const close = (a: string, b: string) => {
  const [r1, g1, b1] = rgb(a), [r2, g2, b2] = rgb(b)
  return Math.hypot(r1 - r2, g1 - g2, b1 - b2) < 110
}

/** Steine müssen sich unterscheiden: ähnliche Farben bekommen eine andere aus der Palette. */
export function withDistinctColors(seats: Seat[]): Seat[] {
  const used: string[] = []
  return seats.map((s) => {
    let color = s.user.color
    if (used.some((u) => close(u, color))) color = PALETTE.find((p) => !used.some((u) => close(u, p))) ?? color
    used.push(color)
    return color === s.user.color ? s : { ...s, user: { ...s.user, color } }
  })
}
