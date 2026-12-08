const SAMPLES = 90

/**
 * Misst, ob die Arena beim Rollen dauerhaft ruckelt. Dann schaltet die Szene die Auflösung herunter –
 * Schritt für Schritt und nie wieder hoch (kein Hin und Her auf schwachen Tablets).
 */
export class FrameWatch {
  private sum = 0
  private count = 0

  /**
   * Abstand zum letzten Bild eintragen; true = jetzt herunterschalten.
   * Scharf (über 1 Pixel pro Punkt) schon unter ≈ 36 Bildern/s; noch unschärfer erst unter ≈ 25 –
   * so macht der Stromsparmodus (30 Bilder/s) das Bild nicht matschig.
   */
  isSlow(gapMs: number, pixelRatio: number): boolean {
    if (gapMs > 250) return false // Tab war weg, Ruckler beim Laden – zählt nicht
    this.sum += gapMs
    this.count++
    if (this.count < SAMPLES) return false
    const avg = this.sum / this.count
    this.sum = 0
    this.count = 0
    return avg > (pixelRatio > 1 ? 28 : 40)
  }
}
