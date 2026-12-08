/**
 * Kleine Sound-Effekte, live erzeugt per WebAudio – keine Dateien, kein Netz.
 * Stumm-Einstellung gilt für das ganze Gerät (localStorage).
 */
export type SoundName = 'right' | 'wrong' | 'pop' | 'win' | 'levelUp' | 'place' | 'magic' | 'whoosh' | 'cuckoo' | 'tick'
  | 'blitz' | 'plopp2' | 'ooh' | 'surr' | 'popBack'

const MUTE_KEY = 'spielewelt.muted'
const listeners = new Set<(muted: boolean) => void>()
let ctx: AudioContext | null = null
let sleepTimer: number | undefined
const SLEEP_AFTER_MS = 4000

export function isMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

export function setMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch {
    // privater Modus: dann eben nur für diese Sitzung
  }
  listeners.forEach((fn) => fn(muted))
}

export function onMutedChange(fn: (muted: boolean) => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  // Erst beim ersten Ton erzeugen – Browser erlauben Audio nur nach einem Tippen.
  try {
    ctx ??= new AudioContext()
  } catch {
    return null
  }
  if (ctx.state === 'closed') ctx = new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined)
  // Nach ein paar stillen Sekunden schlafen legen – ein wacher AudioContext hält
  // auf Tablets den Audio-Treiber dauerhaft an (Akku, Ruckeln nach Stunden).
  window.clearTimeout(sleepTimer)
  sleepTimer = window.setTimeout(() => {
    if (ctx?.state === 'running') void ctx.suspend().catch(() => undefined)
  }, SLEEP_AFTER_MS)
  return ctx
}

/** Ein weicher Ton: Frequenz in Hz, Start/Dauer in Sekunden; glideTo = Tonhöhe gleitet bis zum Ende dorthin. */
function tone(ac: AudioContext, freq: number, start: number, duration: number, type: OscillatorType = 'sine', volume = 0.18, glideTo?: number) {
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.value = freq
  const t = ac.currentTime + start
  if (glideTo) {
    osc.frequency.setValueAtTime(freq, t)
    osc.frequency.exponentialRampToValueAtTime(glideTo, t + duration)
  }
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(ac.destination)
  osc.start(t)
  osc.stop(t + duration + 0.05)
}

const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, A4 = 440, F4 = 349.23, G4 = 392, E6 = 1318.5

/** v = optionaler Wert je Ton (z. B. Drall-Stufe −1 … 1 für „surr“) */
const SOUNDS: Record<SoundName, (ac: AudioContext, v: number) => void> = {
  right: (ac) => { tone(ac, E5, 0, 0.15); tone(ac, G5, 0.09, 0.22) },
  // Falsch klingt freundlich, nicht nach "Fehler-Buzzer".
  wrong: (ac) => { tone(ac, A4, 0, 0.18, 'triangle', 0.12); tone(ac, F4, 0.14, 0.28, 'triangle', 0.12) },
  pop: (ac) => tone(ac, C6, 0, 0.09, 'sine', 0.12),
  win: (ac) => [C5, E5, G5, C6].forEach((f, i) => tone(ac, f, i * 0.12, i === 3 ? 0.5 : 0.18, 'triangle')),
  levelUp: (ac) => [G5, C6, G5, C6].forEach((f, i) => tone(ac, f * (1 + i * 0.06), 0.6 + i * 0.09, 0.16, 'square', 0.06)),
  // Bauen: weiches "Plopp" mit kleinem Nachklang
  place: (ac) => { tone(ac, G4, 0, 0.09, 'triangle', 0.16); tone(ac, C5 * 1.5, 0.05, 0.12, 'sine', 0.08) },
  // Etwas Neues entdeckt: funkelnde Leiter nach oben
  magic: (ac) => [C5, E5, G5, C6, E6].forEach((f, i) => tone(ac, f, i * 0.07, i === 4 ? 0.6 : 0.2, 'sine', 0.13)),
  whoosh: (ac) => { tone(ac, 220, 0, 0.25, 'sine', 0.06); tone(ac, 330, 0.08, 0.3, 'sine', 0.05) },
  // Kuckucksuhr: zweimal fallende Terz
  cuckoo: (ac) => [0, 0.42].forEach((d) => { tone(ac, E5 * 1.12, d, 0.18, 'sine', 0.16); tone(ac, C5 * 1.12, d + 0.2, 0.24, 'sine', 0.16) }),
  // Zeiger rastet ein: ganz leises Klicken
  tick: (ac) => tone(ac, 2200, 0, 0.03, 'square', 0.025),
  // Blitzstart: kurzer Knall nach oben + Funkeln
  blitz: (ac) => { tone(ac, 180, 0, 0.12, 'sawtooth', 0.07, 900); tone(ac, E6, 0.06, 0.18, 'triangle', 0.08); tone(ac, C6 * 1.5, 0.12, 0.22, 'sine', 0.06) },
  // Super-Plopp: Plopp mit aufsteigendem Stern-Glitzer
  plopp2: (ac) => { tone(ac, C6, 0, 0.09, 'sine', 0.14); [E6, G5 * 2, C6 * 2].forEach((f, i) => tone(ac, f, 0.08 + i * 0.07, 0.25, 'sine', 0.08)) },
  // Zeitlupe: tiefes, gedehntes „Ooooh“
  ooh: (ac) => { tone(ac, 330, 0, 0.9, 'triangle', 0.08, 220); tone(ac, 415, 0.05, 0.85, 'sine', 0.05, 277) },
  // Drall-Rad: leises Surren – rechts gleitet nach oben, links nach unten, stärker = länger und höher; gerade = kurzer Mittelton
  surr: (ac, v) => {
    const len = 0.12 + Math.abs(v) * 0.16, base = 260 + Math.abs(v) * 120
    tone(ac, base, 0, len, 'triangle', 0.05, v === 0 ? undefined : base * (v > 0 ? 1.5 : 0.66))
    tone(ac, base * 2, 0.02, len * 0.8, 'sine', 0.02, v === 0 ? undefined : base * (v > 0 ? 3 : 1.33))
  },
  // Zurücklegen: weiches „Plopp-zurück“ nach unten
  popBack: (ac) => { tone(ac, C6, 0, 0.08, 'sine', 0.1, G5); tone(ac, G4, 0.07, 0.14, 'triangle', 0.08, F4) },
}

export function playSound(name: SoundName, v = 0): void {
  if (isMuted()) return
  const ac = audio()
  if (!ac) return
  try {
    SOUNDS[name](ac, v)
  } catch {
    // Audio ist nur Deko – nie das Spiel stören.
  }
}
