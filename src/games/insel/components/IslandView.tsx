import { useEffect, useRef, useState } from 'react'
import type { Tiles } from '../model/island'
import { IslandScene } from '../scene/IslandScene'
import styles from './IslandView.module.css'

export interface Burst {
  index: number
  color: string
  /** zählt hoch, damit derselbe Funke zweimal ausgelöst werden kann */
  n: number
}

interface Props {
  tiles: Tiles
  residents: string[]
  night: boolean
  burst: Burst | null
  onTile: (index: number) => void
  onCreature: (id: string) => void
}

/**
 * Leinwand für die 3D-Insel. Jede Szene bekommt eine frische <canvas> (ein verlorener
 * Grafik-Kontext lässt sich nicht wiederbeleben). Geht der Kontext verloren (Tablet-Grafik-Reset),
 * wird die Szene neu aufgebaut; klappt 3D gar nicht, gibt es einen freundlichen Hinweis statt Absturz.
 */
export function IslandView({ tiles, residents, night, burst, onTile, onCreature }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<IslandScene | null>(null)
  const [generation, setGeneration] = useState(0)
  const [broken, setBroken] = useState(false)
  // Neueste Werte, ohne die Szene neu zu bauen
  const latest = useRef({ tiles, residents, night, onTile, onCreature })
  useEffect(() => { latest.current = { tiles, residents, night, onTile, onCreature } })

  useEffect(() => {
    const el = host.current
    if (!el) return
    const canvas = document.createElement('canvas')
    canvas.className = styles.canvas
    canvas.setAttribute('aria-label', 'Deine Insel – tippe auf ein Feld zum Bauen')
    el.appendChild(canvas)
    let s: IslandScene
    try {
      s = new IslandScene(canvas, {
        onTile: (i) => latest.current.onTile(i),
        onCreature: (id) => latest.current.onCreature(id),
      })
    } catch {
      // Kein WebGL (sehr altes Gerät, Grafik gesperrt): Hinweis statt Absturz.
      canvas.remove()
      queueMicrotask(() => setBroken(true))
      return
    }
    const { tiles: t, residents: r, night: n } = latest.current
    s.setTiles(t, false)
    s.setResidents(r, t, false)
    s.setNight(n)
    scene.current = s
    let retry: number | undefined
    const lost = (e: Event) => {
      e.preventDefault()
      retry = window.setTimeout(() => setGeneration((g) => g + 1), 400)
    }
    canvas.addEventListener('webglcontextlost', lost)
    return () => {
      window.clearTimeout(retry)
      canvas.removeEventListener('webglcontextlost', lost)
      scene.current = null
      s.dispose()
      canvas.remove()
    }
  }, [generation])

  useEffect(() => {
    const s = scene.current
    if (!s) return
    s.setTiles(tiles, true)
    s.setResidents(residents, tiles, true)
  }, [tiles, residents])

  useEffect(() => { scene.current?.setNight(night) }, [night])

  useEffect(() => {
    if (burst) scene.current?.burstAt(burst.index, burst.color)
  }, [burst])

  return (
    <div ref={host} className={`${styles.sky} ${night ? styles.night : ''}`}>
      {broken && (
        <p className={styles.broken}>
          🏝️ Die 3D-Insel kann auf diesem Gerät gerade nicht angezeigt werden.<br />Bitte die Seite neu laden.
        </p>
      )}
    </div>
  )
}
