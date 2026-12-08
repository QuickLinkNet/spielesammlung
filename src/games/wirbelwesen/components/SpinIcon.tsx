import { SPIN_START } from '../config/tricks'

const C = 20

/** Punkt auf dem Kreis um die Mitte (Grad, im Uhrzeigersinn ab rechts – SVG-y zeigt nach unten). */
const at = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) }
}

/** Bogen im Uhrzeigersinn mit Pfeilspitze am Ende. */
function Arrow({ r, from, span, width }: { r: number; from: number; span: number; width: number }) {
  const a = at(r, from), b = at(r, from + span), big = span > 180 ? 1 : 0
  const d = ((from + span + 90) * Math.PI) / 180, n = d - Math.PI / 2, h = width * 1.5
  const tip = { x: b.x + Math.cos(d) * h * 1.3, y: b.y + Math.sin(d) * h * 1.3 }
  const l = { x: b.x + Math.cos(n) * h - Math.cos(d) * h * 0.4, y: b.y + Math.sin(n) * h - Math.sin(d) * h * 0.4 }
  const q = { x: b.x - Math.cos(n) * h - Math.cos(d) * h * 0.4, y: b.y - Math.sin(n) * h - Math.sin(d) * h * 0.4 }
  return (
    <>
      <path d={`M${a.x} ${a.y} A${r} ${r} 0 ${big} 1 ${b.x} ${b.y}`} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" />
      <path d={`M${tip.x} ${tip.y} L${l.x} ${l.y} L${q.x} ${q.y} Z`} fill="currentColor" />
    </>
  )
}

/**
 * Symbol einer Drall-Stufe – gezeichnet statt ⟲/⟳ (die fehlen auf manchen Tablets):
 * ● gerade · ein Bogen = links/rechts · zwei Bögen = stark. Links ist das Spiegelbild von rechts.
 */
export function SpinIcon({ step, size = 34 }: { step: number; size?: number }) {
  const strength = Math.abs(step - SPIN_START)
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden focusable="false">
      {strength === 0 ? <circle cx={C} cy={C} r={7} fill="currentColor" /> : (
        <g transform={step < SPIN_START ? `translate(40 0) scale(-1 1)` : undefined}>
          <Arrow r={13} from={150} span={235} width={4} />
          {strength === 2 && <Arrow r={6} from={170} span={200} width={3.4} />}
        </g>
      )}
    </svg>
  )
}
