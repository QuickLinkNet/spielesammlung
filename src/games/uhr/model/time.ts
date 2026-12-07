// Uhrzeit-Logik: rein und ohne React, damit sie direkt mit Node getestet werden kann.

/** Uhrzeit auf dem Zifferblatt: h 1–12, m 0–59 */
export interface Time { h: number; m: number }
export type Hand = 'hour' | 'minute'
export type Rng = () => number

const pad = (n: number) => String(n).padStart(2, '0')
export const nextHour = (h: number) => (h % 12) + 1
export const prevHour = (h: number) => ((h + 10) % 12) + 1

/** Eindeutiger Schlüssel, z. B. "3:05" – auch die Digital-Anzeige */
export const keyOf = (t: Time) => `${t.h}:${pad(t.m)}`
export function parseKey(key: string): Time {
  const [h, m] = key.split(':').map(Number)
  return { h, m }
}
export const sameTime = (a: Time, b: Time) => a.h % 12 === b.h % 12 && a.m === b.m

/** So sagt man es: "3 Uhr", "halb 4", "Viertel vor 4", "5 nach halb 4" … */
export function sayTime({ h, m }: Time): string {
  const n = nextHour(h)
  if (m === 0) return `${h} Uhr`
  if (m === 15) return `Viertel nach ${h}`
  if (m === 30) return `halb ${n}`
  if (m === 45) return `Viertel vor ${n}`
  if (m <= 20) return `${m} nach ${h}`
  if (m < 30) return `${30 - m} vor halb ${n}`
  if (m < 40) return `${m - 30} nach halb ${n}`
  return `${60 - m} vor ${n}`
}

/** Beschriftung einer Antwort: gesprochen – auf der Minuten-Stufe digital (sonst zu lang). */
export const labelOf = (t: Time, step: number) => (step === 1 ? keyOf(t) : sayTime(t))

/** Zeiger-Winkel in Grad (0 = oben, im Uhrzeigersinn) */
export function handAngles({ h, m }: Time): Record<Hand, number> {
  return { minute: m * 6, hour: ((h % 12) + m / 60) * 30 }
}

export const snapMinutes = (m: number, step: number) => (step >= 60 ? 0 : (Math.round(m / step) * step) % 60)
const onGrid = (t: Time, step: number) => (step >= 60 ? t.m === 0 : t.m % step === 0)
const angleGap = (a: number, b: number) => Math.min(Math.abs(a - b) % 360, 360 - (Math.abs(a - b) % 360))

/** Welchen Zeiger greift das Kind? Den, der dem Finger am nächsten ist (volle Stunden: immer den kleinen). */
export function pickHand(t: Time, deg: number, step: number): Hand {
  if (step >= 60) return 'hour'
  const a = handAngles(t)
  return angleGap(a.hour, deg) < angleGap(a.minute, deg) ? 'hour' : 'minute'
}

/** Zeiger auf einen Winkel ziehen. Läuft der große Zeiger über die 12, wandert der kleine mit. */
export function dragTo(t: Time, hand: Hand, deg: number, step: number): Time {
  const d = ((deg % 360) + 360) % 360
  if (hand === 'hour') {
    const h = Math.round(d / 30 - t.m / 60)
    return { h: ((h % 12) + 12) % 12 || 12, m: t.m }
  }
  if (step >= 60) return t
  const m = snapMinutes(d / 6, step)
  let h = t.h
  if (t.m >= 40 && m <= 20) h = nextHour(h)
  else if (t.m <= 20 && m >= 40) h = prevHour(h)
  return { h, m }
}

/** Feinmotorik-Hilfe: ein Raster-Schritt vor oder zurück (bei vollen Stunden: eine Stunde). */
export function nudge(t: Time, step: number, dir: 1 | -1): Time {
  if (step >= 60) return { h: ((((t.h - 1 + dir) % 12) + 12) % 12) + 1, m: 0 }
  const total = ((t.h % 12) * 60 + t.m + dir * step + 720) % 720
  return { h: Math.floor(total / 60) || 12, m: total % 60 }
}

const int = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1))
function shuffle<T>(rng: Rng, items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Zufällige Uhrzeit im Raster; volle Stunden kommen auf höheren Stufen seltener. */
export function randomTime(step: number, rng: Rng): Time {
  const h = int(rng, 1, 12)
  if (step >= 60) return { h, m: 0 }
  let m = int(rng, 0, 60 / step - 1) * step
  if (m === 0) m = int(rng, 0, 60 / step - 1) * step
  return { h, m }
}

/**
 * Drei falsche Antworten, die typische Fehler abbilden:
 * Stunde daneben ("halb 4" ist 3:30, nicht 4:30), Zeiger vertauscht, gespiegelt, Minuten daneben.
 */
export function distractors(t: Time, step: number, rng: Rng): Time[] {
  const swapped = t.m % 5 === 0 ? { h: t.m === 0 ? 12 : t.m / 5, m: (t.h % 12) * 5 } : null
  const candidates: (Time | null)[] = [
    { h: nextHour(t.h), m: t.m },
    { h: prevHour(t.h), m: t.m },
    swapped,
    { h: 12 - (t.h % 12) || 12, m: (60 - t.m) % 60 },
    step < 60 ? { h: t.h, m: (t.m + step) % 60 } : { h: nextHour(nextHour(t.h)), m: 0 },
    step < 60 ? { h: t.h, m: (t.m + 60 - step) % 60 } : { h: prevHour(prevHour(t.h)), m: 0 },
  ]
  const seen = new Set([keyOf(t)])
  const out: Time[] = []
  const add = (c: Time | null) => {
    if (!c || out.length >= 3 || !onGrid(c, step) || seen.has(keyOf(c))) return
    seen.add(keyOf(c))
    out.push(c)
  }
  shuffle(rng, candidates.slice(0, 2)).forEach(add) // Stunde daneben ist der häufigste Fehler: fast immer dabei
  shuffle(rng, candidates.slice(2)).forEach(add)
  for (let guard = 0; out.length < 3 && guard < 50; guard++) add(randomTime(step, rng))
  return out
}

export { shuffle }
