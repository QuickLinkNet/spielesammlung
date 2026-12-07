/** Mini-Animationen ohne Bibliothek: Dauer in Sekunden, k läuft von 0 bis 1. */
interface Tween {
  t: number
  dur: number
  step: (k: number) => void
  done?: () => void
}

export class Tweens {
  private list: Tween[] = []

  add(dur: number, step: (k: number) => void, done?: () => void): void {
    this.list.push({ t: 0, dur, step, done })
  }

  get busy(): boolean {
    return this.list.length > 0
  }

  update(dt: number): void {
    if (this.list.length === 0) return
    const next: Tween[] = []
    for (const tw of this.list) {
      tw.t += dt
      const k = Math.min(1, tw.t / tw.dur)
      tw.step(k)
      if (k < 1) next.push(tw)
      else tw.done?.()
    }
    this.list = next
  }

  clear(): void {
    this.list = []
  }
}
