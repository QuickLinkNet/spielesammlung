import { pickVoice } from './voices'

/** Vorlesen über die eingebaute Sprachausgabe des Geräts; nimmt die natürlichste deutsche Stimme. */
export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

export interface SpeakOptions {
  /** 1 = normal, höher = hellere Stimme (z. B. Funzel). */
  pitch?: number
  rate?: number
}

let voices: SpeechSynthesisVoice[] = []
const loadVoices = () => {
  voices = window.speechSynthesis.getVoices()
}
if (canSpeak()) {
  loadVoices()
  window.speechSynthesis.addEventListener('voiceschanged', loadVoices)
}

function say(text: string, opts: SpeakOptions, voice: SpeechSynthesisVoice | undefined): void {
  const u = new SpeechSynthesisUtterance(text)
  u.lang = voice?.lang ?? 'de-DE'
  u.rate = opts.rate ?? 0.9
  u.pitch = opts.pitch ?? 1
  if (voice) u.voice = voice
  // Online-Stimme ohne Internet → einmal mit der besten Offline-Stimme nochmal.
  if (voice && !voice.localService) {
    u.onerror = (e) => {
      if (e.error !== 'interrupted' && e.error !== 'canceled') say(text, opts, pickVoice(voices, true))
    }
  }
  window.speechSynthesis.speak(u)
}

export function speak(text: string, opts: SpeakOptions = {}): void {
  if (!canSpeak()) return
  window.speechSynthesis.cancel()
  if (!voices.length) loadVoices()
  say(text, opts, pickVoice(voices))
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel()
}
