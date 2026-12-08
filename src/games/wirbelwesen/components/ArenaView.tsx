import { useEffect, useRef, useState } from 'react'
import type { ArenaDriver } from '../play/MatchController'
import { ArenaScene } from '../scene/ArenaScene'
import styles from './ArenaView.module.css'

interface Props {
  driver: ArenaDriver
  colors: [string, string]
  onHit?: (force: number) => void
}

/**
 * Leinwand für die 3D-Arena (unten 3D, darüber 2D fürs Zielen). Jede Szene bekommt frische Leinwände –
 * ein verlorener Grafik-Kontext (Tablet-Grafik-Reset) baut die Szene neu auf; ohne WebGL gibt es einen Hinweis.
 */
export function ArenaView({ driver, colors, onHit }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const [generation, setGeneration] = useState(0)
  const [broken, setBroken] = useState(false)
  const latest = useRef(onHit)
  useEffect(() => { latest.current = onHit })
  const [c0, c1] = colors

  useEffect(() => {
    const el = host.current
    if (!el) return
    const gl = document.createElement('canvas'), fx = document.createElement('canvas')
    gl.className = styles.canvas
    fx.className = `${styles.canvas} ${styles.touch}`
    fx.setAttribute('aria-label', 'Arena – aufs Feld tippen, zurückziehen und loslassen zum Werfen')
    el.append(gl, fx)
    let scene: ArenaScene
    try {
      scene = new ArenaScene(gl, fx, driver, [c0, c1], { onHit: (f) => latest.current?.(f) })
    } catch {
      gl.remove()
      fx.remove()
      queueMicrotask(() => setBroken(true))
      return
    }
    let retry: number | undefined
    const lost = (e: Event) => {
      e.preventDefault()
      retry = window.setTimeout(() => setGeneration((g) => g + 1), 400)
    }
    gl.addEventListener('webglcontextlost', lost)
    return () => {
      window.clearTimeout(retry)
      gl.removeEventListener('webglcontextlost', lost)
      scene.dispose()
      gl.remove()
      fx.remove()
    }
  }, [driver, c0, c1, generation])

  return (
    <div ref={host} className={styles.host}>
      {broken && <p className={styles.broken}>🌀 Die 3D-Arena kann auf diesem Gerät gerade nicht angezeigt werden.<br />Bitte die Seite neu laden.</p>}
    </div>
  )
}
