import { useLayoutEffect, useState } from 'react'
import type { RefObject } from 'react'
import styles from './LessonMap.module.css'

/**
 * Sichtbare Pfad-Linie hinter den Stationen: misst die Mitten der Knöpfe (data-station) im Pfad und verbindet sie
 * in Reihenfolge – so stimmt die Schlange hochkant (Zickzack) wie quer (Reihe 2 rückwärts 8→5).
 * done = so viele Stationen am Anfang sind geschafft (dieser Teil der Linie leuchtet).
 */
export function PathLine({ list, done }: { list: RefObject<HTMLOListElement | null>; done: number }) {
  const [points, setPoints] = useState<[number, number][]>([])
  useLayoutEffect(() => {
    const ol = list.current
    if (!ol) return
    const measure = () => {
      const box = (ol.parentElement ?? ol).getBoundingClientRect()
      setPoints([...ol.querySelectorAll<HTMLElement>('[data-station]')].map((el) => {
        const r = el.getBoundingClientRect()
        return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]
      }))
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(ol.parentElement ?? ol)
    return () => watch.disconnect()
  }, [list])
  if (points.length < 2) return null
  const line = (pts: [number, number][]) => pts.map(([x, y]) => `${x},${y}`).join(' ')
  return (
    <svg className={styles.line} aria-hidden>
      <polyline points={line(points)} className={styles.trail} />
      {done > 1 && <polyline points={line(points.slice(0, done))} className={styles.trailDone} />}
    </svg>
  )
}
