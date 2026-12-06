/**
 * Wortliste in Großbuchstaben (die lernen Kinder zuerst).
 * clearStart = der erste Buchstabe klingt wie sein Name (für "Anlaut"); SCH/PF/EU/V usw. sind dafür ungeeignet.
 */
export interface ZooWord {
  word: string
  emoji: string
  clearStart: boolean
}

export const WORDS: ZooWord[] = [
  { word: 'AFFE', emoji: '🐒', clearStart: true },
  { word: 'AMEISE', emoji: '🐜', clearStart: true },
  { word: 'BÄR', emoji: '🐻', clearStart: true },
  { word: 'BIENE', emoji: '🐝', clearStart: true },
  { word: 'DELFIN', emoji: '🐬', clearStart: true },
  { word: 'ELEFANT', emoji: '🐘', clearStart: true },
  { word: 'ENTE', emoji: '🦆', clearStart: true },
  { word: 'EULE', emoji: '🦉', clearStart: false },
  { word: 'FISCH', emoji: '🐟', clearStart: true },
  { word: 'FROSCH', emoji: '🐸', clearStart: true },
  { word: 'FUCHS', emoji: '🦊', clearStart: true },
  { word: 'GIRAFFE', emoji: '🦒', clearStart: true },
  { word: 'HASE', emoji: '🐰', clearStart: true },
  { word: 'HUHN', emoji: '🐔', clearStart: true },
  { word: 'HUND', emoji: '🐶', clearStart: true },
  { word: 'IGEL', emoji: '🦔', clearStart: true },
  { word: 'KAMEL', emoji: '🐫', clearStart: true },
  { word: 'KATZE', emoji: '🐱', clearStart: true },
  { word: 'KOALA', emoji: '🐨', clearStart: true },
  { word: 'KUH', emoji: '🐮', clearStart: true },
  { word: 'LAMA', emoji: '🦙', clearStart: true },
  { word: 'LÖWE', emoji: '🦁', clearStart: true },
  { word: 'MAUS', emoji: '🐭', clearStart: true },
  { word: 'NASHORN', emoji: '🦏', clearStart: true },
  { word: 'OKTOPUS', emoji: '🐙', clearStart: true },
  { word: 'PANDA', emoji: '🐼', clearStart: true },
  { word: 'PFERD', emoji: '🐴', clearStart: false },
  { word: 'PINGUIN', emoji: '🐧', clearStart: true },
  { word: 'RAUPE', emoji: '🐛', clearStart: true },
  { word: 'ROBBE', emoji: '🦭', clearStart: true },
  { word: 'SCHAF', emoji: '🐑', clearStart: false },
  { word: 'SCHNECKE', emoji: '🐌', clearStart: false },
  { word: 'SCHWEIN', emoji: '🐷', clearStart: false },
  { word: 'TIGER', emoji: '🐯', clearStart: true },
  { word: 'UHU', emoji: '🦉', clearStart: true },
  { word: 'WAL', emoji: '🐳', clearStart: true },
  { word: 'WOLF', emoji: '🐺', clearStart: true },
  { word: 'ZEBRA', emoji: '🦓', clearStart: true },
]

/** Buchstaben, die als falsche Antworten taugen (gut unterscheidbar, kein Q/X/Y). */
export const ALPHABET = 'ABDEFGHIKLMNOPRSTUWZ'.split('')
