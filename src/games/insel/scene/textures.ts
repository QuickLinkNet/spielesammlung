import * as THREE from 'three'

/** Emoji als "Sticker" (weißer Rand) – so sehen die Tiere aus wie im Sticker-Album. */
const emojiCache = new Map<string, THREE.CanvasTexture>()

export function emojiTexture(emoji: string): THREE.CanvasTexture {
  const hit = emojiCache.get(emoji)
  if (hit) return hit
  const size = 128, pad = 10
  const glyph = document.createElement('canvas')
  glyph.width = glyph.height = size
  const g = glyph.getContext('2d')!
  g.font = `${size - pad * 2 - 8}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(emoji, size / 2, size / 2 + 6)

  // Weiße Silhouette als Rand: das Glyph in 12 Richtungen versetzt, weiß eingefärbt.
  const outline = document.createElement('canvas')
  outline.width = outline.height = size
  const o = outline.getContext('2d')!
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2
    o.drawImage(glyph, Math.cos(a) * 5, Math.sin(a) * 5)
  }
  o.globalCompositeOperation = 'source-in'
  o.fillStyle = '#ffffff'
  o.fillRect(0, 0, size, size)
  o.globalCompositeOperation = 'source-over'
  o.drawImage(glyph, 0, 0)

  const tex = new THREE.CanvasTexture(outline)
  tex.colorSpace = THREE.SRGBColorSpace
  emojiCache.set(emoji, tex)
  return tex
}

/** Weicher Lichtpunkt (Laternen-Schein, Glühwürmchen, Funken). */
let glow: THREE.CanvasTexture | null = null
export function glowTexture(): THREE.CanvasTexture {
  if (glow) return glow
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.35, 'rgba(255,255,255,0.55)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  glow = new THREE.CanvasTexture(c)
  return glow
}

/** Runder, weicher Schatten unter Tieren (billiger als echte Schatten). */
let blob: THREE.CanvasTexture | null = null
export function blobTexture(): THREE.CanvasTexture {
  if (blob) return blob
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30)
  grad.addColorStop(0, 'rgba(30,20,60,0.45)')
  grad.addColorStop(1, 'rgba(30,20,60,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  blob = new THREE.CanvasTexture(c)
  return blob
}

export function disposeTextures(): void {
  emojiCache.forEach((t) => t.dispose())
  emojiCache.clear()
  glow?.dispose()
  blob?.dispose()
  glow = blob = null
}
