// Aufgaben für Uhr-Profi – rein, mit Node testbar.
import { distractors, keyOf, randomTime, sameTime, shuffle } from './time.ts'
import type { Rng, Time } from './time.ts'

/**
 * read = Uhr ablesen (Zeit antippen) · pick = passende Uhr finden · set = Zeiger selbst drehen.
 * Die Arten wechseln sich ab – so bleibt es spannend.
 */
export type TaskKind = 'read' | 'pick' | 'set'

export interface Activity { emoji: string; text: string }

export interface ClockTask {
  kind: TaskKind
  time: Time
  /** Schlüssel ("3:30") der 4 Antworten bei read/pick; bei set leer */
  choices: string[]
  answer: string
  /** Kleiner Tagesablauf: "🥣 Frühstück um halb 8" */
  activity: Activity
}

/** Was um welche Stunde passiert (12-Stunden-Uhr: morgens oder abends). */
const DAY: Record<number, Activity[]> = {
  1: [{ emoji: '😴', text: 'Mittagsruhe' }, { emoji: '🧩', text: 'Puzzeln' }],
  2: [{ emoji: '🎨', text: 'Malen' }, { emoji: '🏊', text: 'Schwimmbad' }],
  3: [{ emoji: '🧁', text: 'Kuchen essen' }, { emoji: '🛝', text: 'Spielplatz' }],
  4: [{ emoji: '⚽', text: 'Fußball' }, { emoji: '🚲', text: 'Fahrrad fahren' }],
  5: [{ emoji: '🐶', text: 'Gassi gehen' }, { emoji: '🧱', text: 'Bauklötze' }],
  6: [{ emoji: '🍞', text: 'Abendbrot' }, { emoji: '🐓', text: 'Der Hahn kräht' }],
  7: [{ emoji: '🥣', text: 'Frühstück' }, { emoji: '🛁', text: 'Baden' }],
  8: [{ emoji: '🎒', text: 'Ab in die Schule' }, { emoji: '📖', text: 'Gute-Nacht-Geschichte' }],
  9: [{ emoji: '🧸', text: 'Spielen' }, { emoji: '🌙', text: 'Schlafenszeit' }],
  10: [{ emoji: '🍎', text: 'Obstpause' }, { emoji: '🎵', text: 'Musik machen' }],
  11: [{ emoji: '🛒', text: 'Einkaufen' }, { emoji: '🌳', text: 'Waldspaziergang' }],
  12: [{ emoji: '🍝', text: 'Mittagessen' }, { emoji: '🦉', text: 'Die Eule wird wach' }],
}

const KINDS: TaskKind[] = ['read', 'pick', 'set']

export function makeTask(step: number, previous: ClockTask | null, rng: Rng = Math.random): ClockTask {
  const kinds = previous ? KINDS.filter((k) => k !== previous.kind) : KINDS
  const kind = kinds[Math.floor(rng() * kinds.length)]
  let time = randomTime(step, rng)
  for (let guard = 0; previous && sameTime(time, previous.time) && guard < 10; guard++) time = randomTime(step, rng)
  const options = DAY[time.h]
  const activity = options[Math.floor(rng() * options.length)]
  const answer = keyOf(time)
  const choices = kind === 'set' ? [] : shuffle(rng, [answer, ...distractors(time, step, rng).map(keyOf)])
  return { kind, time, choices, answer, activity }
}
