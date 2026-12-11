import assert from 'node:assert/strict'
import test from 'node:test'
import { kidWinRate } from './kidSim.ts'

/**
 * Küken-Eule 🐣 für die Jüngsten: das Kind-Modell (kidSim.ts – plant wie die leichte Eule, wirft aber ±0,25 rad / ±30 %,
 * kaum Tricks) soll etwa jede zweite Partie gewinnen (Ziel 40–55 %), gegen die leichte Eule deutlich seltener.
 * Geprüft mit Spielraum (300 Partien schwanken um ±3–4 Punkte). Beim Einbau (1000 Partien): Küken 49 %, leicht 15 %.
 */
const MATCHES = 300

test(`Küken-Eule: Kind-Modell gewinnt etwa die Hälfte (${MATCHES} Partien), gegen „leicht“ deutlich weniger`, () => {
  const kueken = kidWinRate(MATCHES, 'kueken')
  assert.ok(kueken >= 0.36 && kueken <= 0.6, `Kind gegen Küken: ${(kueken * 100).toFixed(1)} %`)
  const leicht = kidWinRate(150, 'leicht')
  assert.ok(leicht < kueken - 0.15, `Kind gegen leicht: ${(leicht * 100).toFixed(1)} % (Küken ${(kueken * 100).toFixed(1)} %)`)
})
