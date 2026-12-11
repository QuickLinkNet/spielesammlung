/**
 * Rangliste der Gerätestimmen: natürliche/neuronale Stimmen zuerst, Roboter- und Spaßstimmen zuletzt.
 * Edge: „Katja Online (Natural)“, Chrome: „Google Deutsch“, iPad: „Anna (Erweitert)“.
 * Reine Logik ohne Browser, damit sie testbar ist.
 */
export interface VoiceLike {
  name: string
  lang: string
  localService: boolean
}

const BONUS: [RegExp, number][] = [
  [/natural|neural/i, 60],
  [/premium/i, 50],
  [/enhanced|erweitert|verbessert/i, 45],
  [/google/i, 35],
  [/online/i, 20],
]

/** Alte Systemstimmen (Windows-Desktop, eSpeak) und Spaßstimmen (iOS Oma/Opa …) klingen nach Computer. */
const MALUS = /espeak|eloquence|desktop|\b(hedda|stefan|grandma|grandpa|oma|opa|eddy|flo|reed|rocko|sandy|shelley)\b/i

export function voiceScore(v: VoiceLike): number {
  const lang = v.lang.replace('_', '-').toLowerCase()
  if (!lang.startsWith('de')) return -Infinity
  let score = lang === 'de-de' ? 10 : 5
  for (const [re, points] of BONUS) if (re.test(v.name)) score += points
  if (!v.localService) score += 15
  if (MALUS.test(v.name)) score -= 80
  return score
}

/** Beste deutsche Stimme; onlyLocal = nur Offline-Stimmen (Rückfall ohne Internet). */
export function pickVoice<T extends VoiceLike>(voices: readonly T[], onlyLocal = false): T | undefined {
  let best: T | undefined
  let bestScore = -Infinity
  for (const v of voices) {
    if (onlyLocal && !v.localService) continue
    const score = voiceScore(v)
    if (score > bestScore) {
      best = v
      bestScore = score
    }
  }
  return best
}
