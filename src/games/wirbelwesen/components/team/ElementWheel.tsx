import { useId } from 'react'
import { BEATS, beatenBy, CIRCLES, ELEMENTS } from '../../config/elements'
import type { Element } from '../../config/elements'
import styles from './ElementWheel.module.css'

const R = 19
const WIN = '#7dff9b'
const LOSE = '#ff8fa3'

/** Ecken eines Dreiecks: oben, unten links, unten rechts. */
const corners = (cx: number) => [{ x: cx, y: 24 }, { x: cx - 48, y: 104 }, { x: cx + 48, y: 104 }]

/**
 * Element-Rad: die zwei Kreise als Dreiecke, Pfeil = „schlägt“. Das gewählte Element leuchtet,
 * grün zeigt, wen es schlägt, rot, wer es schlägt. Darunter in Worten („Feuer schlägt Erde“).
 */
export function ElementWheel({ focus }: { focus: Element }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const at = new Map<Element, { x: number; y: number }>()
  CIRCLES.forEach((c, k) => c.ring.forEach((el, i) => at.set(el, corners(70 + k * 140)[i])))
  const arrow = (from: Element) => {
    const a = at.get(from), b = at.get(BEATS[from])
    if (!a || !b) return null
    const len = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / len, uy = (b.y - a.y) / len
    const color = from === focus ? WIN : BEATS[from] === focus ? LOSE : '#ffffff55'
    const mark = from === focus ? 'win' : BEATS[from] === focus ? 'lose' : 'dim'
    return <line key={from} x1={a.x + ux * (R + 3)} y1={a.y + uy * (R + 3)} x2={b.x - ux * (R + 8)} y2={b.y - uy * (R + 8)}
      stroke={color} strokeWidth={from === focus || BEATS[from] === focus ? 4 : 2.5} strokeLinecap="round" markerEnd={`url(#${id}${mark})`} />
  }
  const marker = (name: string, color: string) => (
    <marker id={`${id}${name}`} viewBox="0 0 10 10" refX="3" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 Z" fill={color} />
    </marker>
  )
  const win = BEATS[focus], lose = beatenBy(focus), e = ELEMENTS
  return (
    <figure className={styles.wheel}>
      <svg viewBox="0 0 280 140" aria-hidden focusable="false">
        <defs>{marker('win', WIN)}{marker('lose', LOSE)}{marker('dim', '#ffffff55')}</defs>
        {CIRCLES.map((c, k) => (
          <g key={c.name}>
            {c.ring.map(arrow)}
            <text x={70 + k * 140} y={136} textAnchor="middle" className={styles.circle}>{c.name}</text>
          </g>
        ))}
        {[...at].map(([el, p]) => (
          <g key={el} className={el === focus ? styles.focus : undefined}>
            <circle cx={p.x} cy={p.y} r={el === focus ? R + 3 : R} fill={e[el].core ?? e[el].color} stroke={el === focus ? '#fff' : e[el].light} strokeWidth={el === focus ? 4 : 2} />
            <text x={p.x} y={p.y + 7} textAnchor="middle" fontSize="19">{e[el].icon}</text>
          </g>
        ))}
      </svg>
      <figcaption aria-live="polite">
        <span style={{ color: WIN }}>{e[focus].icon} {e[focus].name} schlägt {e[win].name} {e[win].icon}</span>
        <span style={{ color: LOSE }}>{e[lose].icon} {e[lose].name} schlägt {e[focus].name} {e[focus].icon}</span>
      </figcaption>
    </figure>
  )
}
