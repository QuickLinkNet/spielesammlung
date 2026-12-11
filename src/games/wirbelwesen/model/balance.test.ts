import assert from 'node:assert/strict'
import test from 'node:test'
import { runBalance } from './balanceSim.ts'

/**
 * Balance-Test (Spieldesign § 9): Eule gegen Eule über viele gesäte Partien, beide mit Zufalls-Team.
 * Ziel laut Design: jedes Wesen gewinnt 40–60 %. Geprüft wird mit 35–65 %, weil die Rechnung chaotisch ist –
 * schon eine kleine Zahl-Änderung mischt alle Partien neu, und bei 400 Partien (≈ 200 je Wesen) schwankt
 * die Quote eines Wesens um etwa ±5 Punkte. Liegt ein Wesen außerhalb, dominiert es grob (oder ist grob zu schwach):
 * dann in config/abilities.ts (ABILITY) bzw. config/creatures.ts nachstellen.
 * Stand E3 (2 × 1500 Partien): 39–64 %, oben Flammo/Moosel/Strahlhorn, unten Wellix/Federsaus/Pustel –
 * rohe Kraft wiegt in der Eulen-Rechnung schwerer als Tempo und Drall.
 * Stand Dez. 2026 (nach dem Spieltest nachgestellt): leicht 46–56 % (1500 Partien), schlau 45–56 % (1000), Wind-Anführer 47/48 %.
 * Leichte Eule (grob gerechnet, ~20 s) – die schlaue rechnet genauer, braucht aber fünfmal so lange.
 */
const MATCHES = 400
const LOW = 0.35
const HIGH = 0.65

test(`Balance: kein Wesen dominiert grob (Eule gegen Eule, ${MATCHES} Partien, ${LOW * 100}–${HIGH * 100} %)`, () => {
  const result = runBalance(MATCHES, 'leicht')
  assert.ok(result.undecided <= MATCHES * 0.02, `zu viele Partien ohne Sieger: ${result.undecided}`)
  for (const [id, c] of Object.entries(result.creatures)) {
    assert.ok(c.games >= MATCHES * 0.35, `${id} spielt zu selten mit: ${c.games}`)
    assert.ok(c.rate >= LOW && c.rate <= HIGH, `${id} gewinnt ${(c.rate * 100).toFixed(1)} % (${c.wins}/${c.games})`)
  }
})
