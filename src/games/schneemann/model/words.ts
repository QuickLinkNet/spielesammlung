// Wörter zum Raten – jedes mit Bild, damit auch Kinder, die noch nicht lesen, mitspielen können.
// Rein, ohne Imports (Node-Tests).

export type SnowLevel = 'bild' | 'kurz' | 'lang'

export interface SnowLevelInfo {
  id: SnowLevel
  label: string
  icon: string
  hint: string
}

export const LEVELS: SnowLevelInfo[] = [
  { id: 'bild', label: 'Mit Bild', icon: '🖼️', hint: 'Kurze Wörter, das Bild hilft' },
  { id: 'kurz', label: 'Ohne Bild', icon: '🔤', hint: 'Wörter mit 4–5 Buchstaben' },
  { id: 'lang', label: 'Lange Wörter', icon: '📏', hint: '6 Buchstaben und mehr' },
]

export interface Word {
  word: string
  emoji: string
}

const w = (list: string): Word[] => list.split(' ').map((pair) => {
  const [word, emoji] = pair.split(':')
  return { word, emoji }
})

/** Großbuchstaben, Umlaute erlaubt (eigene Tasten Ä Ö Ü). */
export const WORDS: Word[] = w(
  'HUND:🐶 KATZE:🐱 MAUS:🐭 BALL:⚽ BAUM:🌳 EIS:🍦 HAUS:🏠 AUTO:🚗 MOND:🌙 SONNE:☀️ FISCH:🐟 ENTE:🦆 ' +
  'KUH:🐮 IGEL:🦔 HASE:🐰 APFEL:🍎 BANANE:🍌 BIRNE:🍐 KIRSCHE:🍒 ZITRONE:🍋 TOMATE:🍅 PIZZA:🍕 KUCHEN:🍰 ' +
  'TORTE:🎂 BREZEL:🥨 EULE:🦉 PFERD:🐴 SCHAF:🐑 SCHWEIN:🐷 BIENE:🐝 FROSCH:🐸 DRACHE:🐉 EINHORN:🦄 ' +
  'RAKETE:🚀 ZUG:🚂 SCHIFF:🚢 FAHRRAD:🚲 TRAKTOR:🚜 BLUME:🌷 STERN:⭐ WOLKE:☁️ REGEN:🌧️ SCHNEE:❄️ ' +
  'HERZ:❤️ BUCH:📖 STIFT:✏️ SCHERE:✂️ KRONE:👑 GESCHENK:🎁 BALLON:🎈 GITARRE:🎸 TROMMEL:🥁 ' +
  'ROBOTER:🤖 PINGUIN:🐧 ELEFANT:🐘 GIRAFFE:🦒 ZEBRA:🦓 AFFE:🐒 TIGER:🐯 LÖWE:🦁 BÄR:🐻 FUCHS:🦊 ' +
  'SCHNECKE:🐌 KÄFER:🐞 KÄSE:🧀 BROT:🍞 MILCH:🥛 MÖHRE:🥕 PILZ:🍄 VOGEL:🐦 OCHSE:🐂 ZIEGE:🐐 ' +
  'SCHLITTEN:🛷 SCHAL:🧣 MÜTZE:🧢 SOCKE:🧦 SCHUH:👟 HOSE:👖 KLEID:👗 UHR:⌚ LAMPE:💡 TELEFON:📞 ' +
  'KERZE:🕯️ GLOCKE:🔔 SCHLÜSSEL:🔑 ANKER:⚓ INSEL:🏝️ VULKAN:🌋 REGENBOGEN:🌈 TANNE:🌲 KAKTUS:🌵 ' +
  'TULPE:🌷 SONNENBLUME:🌻 DELFIN:🐬 WAL:🐳 KRAKE:🐙 KREBS:🦀 HAI:🦈 SCHILDKRÖTE:🐢 DINO:🦖',
)

export function wordsFor(level: SnowLevel): Word[] {
  const len = (x: Word) => [...x.word].length
  if (level === 'bild') return WORDS.filter((x) => len(x) <= 4)
  if (level === 'kurz') return WORDS.filter((x) => len(x) >= 4 && len(x) <= 5)
  return WORDS.filter((x) => len(x) >= 6)
}

export const findLevel = (id: SnowLevel): SnowLevelInfo => LEVELS.find((l) => l.id === id) ?? LEVELS[0]

export function levelForAge(age: number | null): SnowLevel {
  if (age !== null && age <= 5) return 'bild'
  if (age !== null && age <= 7) return 'kurz'
  return 'lang'
}

/** n verschiedene Wörter zur Auswahl (für wer sich ein Wort ausdenkt). */
export function pickChoices(level: SnowLevel, n: number, rng: () => number, avoid: string[] = []): Word[] {
  const pool = wordsFor(level).filter((x) => !avoid.includes(x.word))
  const out: Word[] = []
  const copy = [...pool]
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rng() * copy.length) % copy.length, 1)[0])
  return out
}

export const ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ']
