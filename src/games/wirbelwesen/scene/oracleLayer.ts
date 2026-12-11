import type * as THREE from 'three'
import { PLATE_SIZE } from '../config/arena'
import { ELEMENTS, SPECIALS } from '../config/elements'
import { chosenUnit, oracle } from '../model/oracle'
import type { OracleSign } from '../model/oracle'
import type { ArenaDriver } from '../play/driver'
import { project } from './rings'
import type { Size } from './rings'

const FONT = 'Nunito, ui-rounded, system-ui, sans-serif'
const INK = '#1a1050'
/** gewinnst · knapp (mit Super-Plopp) · zu stark */
const VERDICT = {
  win: { bg: '#3ad07a', fg: INK, mark: '✓' },
  star: { bg: '#ffcf3a', fg: INK, mark: '⭐' },
  lose: { bg: '#ff5a6a', fg: '#ffffff', mark: '✗' },
} as const

interface Label { text: string; sub?: string; bg: string; fg: string; alpha: number }

/** Schild-Text: Kampf = „🌱 350 ⚔️ 310 🌟 ✓“, leer = Bonus oder Erobern. */
function labelFor(sign: OracleSign, mine: string, conquer: boolean): Label | null {
  if (sign.kind === 'own') return null
  if (sign.kind === 'fight') {
    const v = VERDICT[sign.verdict]
    return { text: `${mine} ${sign.mine} ⚔️ ${sign.theirs} ${ELEMENTS[sign.foe].icon} ${v.mark}`, sub: sign.verdict === 'star' ? 'Mit Super-Plopp!' : undefined,
      bg: v.bg, fg: v.fg, alpha: 0.95 }
  }
  if (sign.bonus === 'plate') return { text: `+${sign.amount} ${mine}`, bg: '#ffffff', fg: INK, alpha: 0.88 }
  if (sign.bonus === 'first') return { text: `${SPECIALS.shield.icon} +${sign.amount} wer zuerst`, bg: '#ffffff', fg: INK, alpha: 0.88 }
  return conquer ? { text: '🚩 erobern', bg: '#ffffff', fg: INK, alpha: 0.7 } : null
}

/**
 * Kampf-Orakel (2D über der Arena): Im eigenen Zug beim Zielen zeigt jede freie Platte am vorderen Rand ein kleines Schild
 * für das gewählte Wesen – Kampf-Rechnung in Grün/Gelb/Rot oder den Bonus einer leeren Platte. Liest nur model/oracle.
 */
export class OracleLayer {
  private readonly camera: THREE.Camera

  constructor(camera: THREE.Camera) {
    this.camera = camera
  }

  draw(ctx: CanvasRenderingContext2D, size: Size, d: ArenaDriver): void {
    const s = d.state
    if (d.aim?.byOwl || d.hints === false) return
    const unit = chosenUnit(s, 0)
    if (!unit) return
    const mine = ELEMENTS[unit.creature.element].icon
    const px = Math.round(Math.max(11, Math.min(15, size.w / 42)))
    for (const { plate, sign } of oracle(s, 0)) {
      const label = labelFor(sign, mine, s.rules.conquer)
      if (!label) continue
      // vorderer Plattenrand (zum Spieler hin): Mitte bleibt frei für Wesen, Fahne und Ringe
      const p = project(this.camera, plate.x, plate.y + PLATE_SIZE.h / 2 + 4, 0.02, size)
      this.pill(ctx, label, p.x, p.y, px)
    }
  }

  private pill(ctx: CanvasRenderingContext2D, l: Label, x: number, y: number, px: number): void {
    ctx.save()
    ctx.globalAlpha = l.alpha
    ctx.font = `900 ${px}px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const subPx = Math.round(px * 0.8)
    const w = ctx.measureText(l.text).width + px * 1.1
    const h = l.sub ? px * 2.5 : px * 1.6
    ctx.fillStyle = l.bg
    ctx.strokeStyle = INK
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(x - w / 2, y - h / 2, w, h, Math.min(h / 2, px))
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = l.fg
    ctx.fillText(l.text, x, l.sub ? y - px * 0.45 : y)
    if (l.sub) {
      ctx.font = `800 ${subPx}px ${FONT}`
      ctx.fillText(l.sub, x, y + px * 0.65)
    }
    ctx.restore()
  }
}
