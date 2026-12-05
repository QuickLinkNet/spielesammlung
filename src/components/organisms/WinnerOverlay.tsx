import { useMemo } from 'react'
import type { ReactNode } from 'react'
import './organisms.css'

const CONFETTI_COLORS = ['#ff6b9a', '#3b9dff', '#3bd6a6', '#ffb020', '#9b6bff', '#ff7a45']

export function WinnerOverlay({ children }: { children: ReactNode }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 1.5,
        duration: 2.5 + Math.random() * 2,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotate: Math.random() * 360,
      })),
    [],
  )
  return (
    <div className="winner-overlay">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti"
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
      <div className="winner-overlay__card pop-in">{children}</div>
    </div>
  )
}
