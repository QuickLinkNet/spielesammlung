import { ABILITY, ABILITY_JUDGE } from '../config/abilities.ts'
import { PLATE_SIZE } from '../config/arena.ts'
import { BALL } from '../config/balance.ts'
import { abilityEvent, has } from './abilities.ts'
import { isRooted, plateAt, radiusOf } from './physics.ts'
import { edgeDistance } from './slowmo.ts'
import type { AbilityEvent, Battle, Body, MatchEvent, MatchState, Plate, Side } from './types.ts'

/**
 * Wirkungen nach dem Rollen (Spieldesign § 2.3): Rettung (Schwapp, Platztausch), Plopp (Böe, Leuchtkrone),
 * Kampf-Boni (Mutflamme, Buh!, Leuchtkrone) und die Fähigkeits-Bewertung der Eule. Rein, ohne Zeit.
 */

/** Immun gegen Böe und Platztausch: Wurzelfest auf einer Platte (Frost-Platte kommt in E4). */
export const isImmune = (b: Body, plates: readonly Plate[]) => isRooted(b, plates)

function toHand(s: MatchState, b: Body): void {
  s.bodies.splice(s.bodies.indexOf(b), 1)
  b.unit.home = true
}

const onPlate = (s: MatchState, b: Body) => plateAt(s.plates, b.x, b.y) !== null
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y)

/** § 2.3 Schritt 2: Rettung der geworfenen Kugel, bevor „daneben“ zählt. */
export function rescue(s: MatchState): MatchEvent[] {
  const b = s.thrown
  if (!b || b.open || onPlate(s, b)) return []
  if (has(b, 'schwapp')) return schwapp(s, b)
  if (has(b, 'platztausch')) return swap(s, b)
  return []
}

/** Schwapp: knapp neben einer freien Platte → hinein, an eine freie Stelle. */
function schwapp(s: MatchState, b: Body): MatchEvent[] {
  const { reach, inset } = ABILITY.schwapp
  const near = s.plates.filter((p) => p.wonBy === null)
    .map((p) => ({ p, d: edgeDistance(p, b.x, b.y) })).filter((x) => x.d <= reach).sort((x, y) => x.d - y.d)[0]
  if (!near) return []
  const { p } = near, hw = PLATE_SIZE.w / 2 - inset, hh = PLATE_SIZE.h / 2 - inset
  const clamp = (v: number, c: number, h: number) => Math.max(c - h, Math.min(c + h, v))
  const spots = [
    { x: clamp(b.x, p.x, hw), y: clamp(b.y, p.y, hh) }, { x: p.x, y: p.y },
    { x: p.x - hw, y: p.y - hh }, { x: p.x + hw, y: p.y - hh }, { x: p.x - hw, y: p.y + hh }, { x: p.x + hw, y: p.y + hh },
  ]
  const others = s.bodies.filter((o) => o !== b)
  const room = (pt: { x: number; y: number }) => Math.min(Infinity, ...others.map((o) => dist(o, pt) - radiusOf(o) - BALL.closed))
  const spot = spots.find((pt) => room(pt) >= 0) ?? spots.reduce((best, pt) => (room(pt) > room(best) ? pt : best))
  b.x = spot.x
  b.y = spot.y
  return [abilityEvent(b.unit, b.x, b.y)]
}

/** Platztausch: nächster Gegner auf einer Platte (≤ reach) muss zurück in die Hand, die Kugel nimmt seinen Platz. */
function swap(s: MatchState, b: Body): MatchEvent[] {
  const inReach = s.bodies
    .filter((o) => o.unit.side !== b.unit.side && o.open && onPlate(s, o) && dist(o, b) <= ABILITY.platztausch.reach)
    .sort((x, y) => dist(x, b) - dist(y, b))
  const foe = inReach.find((o) => !isImmune(o, s.plates))
  if (!foe) {
    // nur Wurzel-Wesen in Reichweite: es trotzt (Popup), Mondpfote bleibt daneben
    const rooted = inReach[0]
    return rooted ? [abilityEvent(rooted.unit, rooted.x, rooted.y)] : []
  }
  b.x = foe.x
  b.y = foe.y
  toHand(s, foe)
  return [abilityEvent(b.unit, b.x, b.y, foe.unit)]
}

/**
 * § 2.3 Schritt 5: Plopp-Effekte. Leuchtkrone meldet sich; Böe pustet Gegner im Umkreis weg (innen stärker).
 * pushed = es rollt etwas nach (Phase roll, danach settle ohne Plopp).
 */
export function ploppEffects(s: MatchState, b: Body): { events: MatchEvent[]; pushed: boolean } {
  const events: MatchEvent[] = []
  if (!onPlate(s, b)) return { events, pushed: false }
  if (has(b, 'leuchtkrone')) events.push(abilityEvent(b.unit, b.x, b.y))
  if (!has(b, 'boee')) return { events, pushed: false }
  const { radius, push } = ABILITY.boee
  const blocked: AbilityEvent[] = []
  let pushed = false
  for (const o of s.bodies) {
    if (o === b || o.unit.side === b.unit.side) continue
    const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy)
    if (d > radius) continue
    if (isImmune(o, s.plates)) { blocked.push(abilityEvent(o.unit, o.x, o.y)); continue }
    const v = push * (1 - 0.5 * Math.min(1, d / radius))
    const nx = d > 0 ? dx / d : 0, ny = d > 0 ? dy / d : b.unit.side === 0 ? -1 : 1
    o.vx = nx * v
    o.vy = ny * v
    o.blown = true
    pushed = true
  }
  if (pushed || blocked.length) events.push(abilityEvent(b.unit, b.x, b.y), ...blocked)
  return { events, pushed }
}

/** Leuchtkrone eines Team-Kollegen, die gerade auf einer Platte steht (nicht das Wesen selbst). */
export function crownFor(s: Pick<MatchState, 'bodies' | 'plates'>, me: Body): Body | undefined {
  return s.bodies.find((k) => k !== me && k.unit.side === me.unit.side && k.open && has(k, 'leuchtkrone')
    && plateAt(s.plates, k.x, k.y) !== null)
}

/** Kampf beginnt: Popups für die Fähigkeits-Boni (Mutflamme, Buh!, Leuchtkrone). */
export function battleAbilityEvents(s: MatchState, battle: Battle): AbilityEvent[] {
  const out: AbilityEvent[] = []
  battle.fighters.forEach((f, i) => {
    for (const bonus of battle.power[i].bonuses) {
      const who = bonus.kind === 'mutflamme' ? f : bonus.kind === 'buh' ? battle.fighters[1 - i] : bonus.kind === 'krone' ? crownFor(s, f) : null
      if (who) out.push(abilityEvent(who.unit, who.x, who.y))
    }
  })
  return out
}

/** Eule (schlau): Extra-Punkte für kluge Fähigkeits-Züge – Platztausch, Wurzelfest an umkämpfter Platte, Leuchtkrone zuerst. */
export function abilityJudge(after: MatchState, events: readonly MatchEvent[], side: Side): number {
  let score = 0
  for (const e of events) {
    if (e.type === 'ability' && e.side === side && e.ability === 'platztausch' && e.target) score += ABILITY_JUDGE.swapped
    if (e.type !== 'plopp' || e.body.unit.side !== side || !after.bodies.includes(e.body) || !onPlate(after, e.body)) continue
    const b = e.body
    if (has(b, 'wurzelfest') && after.bodies.some((o) => o.unit.side !== side && dist(o, b) <= ABILITY_JUDGE.near)) {
      score += ABILITY_JUDGE.rootedContested
    }
    if (has(b, 'leuchtkrone') && after.units[side].some((u) => u.home && u.hp > 0)) score += ABILITY_JUDGE.crownFirst
  }
  return score
}
