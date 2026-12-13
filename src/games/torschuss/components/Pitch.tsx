import type { PointerEventHandler, Ref } from 'react'
import { BALL_R, PITCH, VIEW, toScreen } from '../model/pitch'
import type { BallPose } from '../model/pitch'
import { targetCenter } from '../model/shot'
import type { Corner } from '../model/shot'
import { Keeper } from './Keeper'
import styles from './Pitch.module.css'

interface Props {
  svgRef: Ref<SVGSVGElement>
  keeperX: number
  keeperTilt: number
  keeperHappy: boolean
  ball: BallPose
  bonusCorner: Corner | null
  /** Netz wackelt (neuer key = neu wackeln) */
  netShake: number | null
  aim: { x: number; y: number } | null
  onPointerDown: PointerEventHandler<SVGSVGElement>
  onPointerMove: PointerEventHandler<SVGSVGElement>
  onPointerUp: PointerEventHandler<SVGSVGElement>
}

const { goalCenterX: cx, goalHalf: half, goalTop: top, goalBottom: bottom } = PITCH
const left = cx - half
const right = cx + half

/** Die Szene: Rasen, Tor mit Netz, Igel-Torwart, Zielscheibe, Ball. */
export function Pitch({ svgRef, keeperX, keeperTilt, keeperHappy, ball, bonusCorner, netShake, aim, ...handlers }: Props) {
  const keeper = toScreen(keeperX, 0)
  const target = bonusCorner !== null ? toScreen(targetCenter(bonusCorner).x, targetCenter(bonusCorner).y) : null
  return (
    <svg ref={svgRef} className={styles.pitch} viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} preserveAspectRatio="xMidYMid meet"
      role="img" aria-label="Fußballtor mit Igel-Torwart – wisch den Ball zum Tor!" {...handlers}>
      <defs>
        <pattern id="ts-net" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M0,0 L10,10 M10,0 L0,10" stroke="rgba(255,255,255,.55)" strokeWidth="0.8" />
        </pattern>
        <linearGradient id="ts-grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5cc46a" /><stop offset="1" stopColor="#2f9a45" />
        </linearGradient>
        <radialGradient id="ts-ball" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfd8e3" />
        </radialGradient>
      </defs>
      <rect width={VIEW.w} height={110} fill="#9fd8ff" />
      <path d="M0,110 Q60,70 120,100 T240,95 T400,100 L400,110 L0,110 Z" fill="#7bc8f0" />
      <rect y={110} width={VIEW.w} height={VIEW.h - 110} fill="url(#ts-grass)" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 100} y={110} width={50} height={VIEW.h - 110} fill="rgba(255,255,255,.06)" />)}
      <path d={`M30,${bottom} L370,${bottom} M110,${bottom} L90,190 L310,190 L290,${bottom}`} stroke="rgba(255,255,255,.8)" strokeWidth={2} fill="none" />
      <circle cx={PITCH.ballX} cy={PITCH.ballY + 4} r={3} fill="rgba(255,255,255,.8)" />

      <g key={netShake ?? 'still'} className={netShake !== null ? styles.shake : undefined}>
        <rect x={left} y={top} width={half * 2} height={bottom - top} fill="rgba(255,255,255,.18)" />
        <rect x={left} y={top} width={half * 2} height={bottom - top} fill="url(#ts-net)" />
      </g>
      {target && (
        <g className={styles.target} style={{ transformOrigin: `${target.x}px ${target.y}px` }}>
          <circle cx={target.x} cy={target.y} r={30} fill="rgba(255,230,80,.35)" />
          <circle cx={target.x} cy={target.y} r={22} fill="#fff6c2" stroke="#ffb020" strokeWidth={3} />
          <circle cx={target.x} cy={target.y} r={13} fill="#ff6b4a" />
          <text x={target.x} y={target.y + 5} textAnchor="middle" fontSize={14}>⭐</text>
        </g>
      )}
      <Keeper x={keeper.x} y={bottom} tilt={keeperTilt} happy={keeperHappy} />
      <path d={`M${left},${bottom} L${left},${top} L${right},${top} L${right},${bottom}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinejoin="round" />

      {aim && (
        <line x1={PITCH.ballX} y1={PITCH.ballY} x2={aim.x} y2={aim.y} stroke="rgba(255,255,255,.85)" strokeWidth={4}
          strokeDasharray="2 9" strokeLinecap="round" />
      )}
      <ellipse cx={ball.x} cy={ball.y + ball.r * 0.9} rx={ball.r * 0.9} ry={ball.r * 0.3} fill="rgba(0,0,0,.2)" />
      <g transform={`translate(${ball.x} ${ball.y}) scale(${ball.r / BALL_R})`}>
        <circle r={BALL_R} fill="url(#ts-ball)" stroke="#334" strokeWidth={1.5} />
        <path d="M0,-6 L6,-2 L4,5 L-4,5 L-6,-2 Z" fill="#334" />
        <path d="M0,-6 L0,-16 M6,-2 L15,-6 M4,5 L9,13 M-4,5 L-9,13 M-6,-2 L-15,-6" stroke="#334" strokeWidth={1.5} />
      </g>
    </svg>
  )
}
