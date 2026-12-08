# 🌀 Wirbelwesen – Testversion

Team wählen, Kugel schleudern, Drall geben, plopp: Wesen kämpfen um Kraftplatten. Gegen die Eule (leicht/schlau).
Spieldesign (MVP, 6 Etappen): `docs/wirbelwesen-spieldesign.md` · Pitch: `docs/pitch-wirbelwesen.md`
(lokal außerdem: Todo `docs/wirbelwesen-todo.md`, Ur-Prototyp `prototypes/wirbelwesen-3d.html`)

**Stand: Etappe E2 „Elemente & Team“** (auf E1 „Wurf-Gefühl“) – 6 Elemente, 12 Wesen, Team-Wahl mit Anführer,
Element-Platten, müde, Drall-Rad, Zurücklegen, Element-Duell im Kampf.

## Vor der Partie: Team-Wahl (E2)

- 12 Karten in 6 Element-Spalten. **Antippen = ins Team, nochmal = raus.** Platz 1 = **Anführer 👑** (Platz antippen = wird Anführer).
- Der Anführer färbt **deine Element-Platten** (`el1`, vorn links + hinten links, mit Fähnchen in deiner Farbe). Die Eule färbt `el2`.
- **Element-Rad** rechts: zwei Kreise 🔥→🌱→💧→🔥 und 🌟→🌙→💨→🌟 – grün „schlägt“, rot „wird geschlagen“. Fähigkeit steht dabei
  (wirkt erst ab E3, Karte zeigt „bald“).
- 🎲 Zufall · ↩️ Wie letztes Mal (letztes Team je Konto) · **Los!** → die Eule wählt aus den übrigen 9
  (leicht: zufällig, 3 Elemente · schlau: „Hmm… 🦉“, kontert deinen Anführer und dein 2. Wesen) → Teams enthüllt → Arena.
- Im Kampf: −30 Kraft je fehlendem Herz (😴 müde). Hat eine Seite den Element-Vorteil, fliegt ihr Symbol im Kampf-Fenster hinüber
  und platzt über dem Gegner (**Element-Duell**, mit Merksatz).

## So wird geworfen

1. **Drall-Rad** (unten): Stufe antippen ⟲⟲ ⟲ ● ⟳ ⟳⟳ oder Pfeile. Das Wesen dreht sich sichtbar, leises Surren. Bleibt gemerkt.
2. **Finger aufs Feld, zurückziehen** → Bahn-Punkte mit Kurve (Rad ist jetzt 🔒). Ein goldener **Spann-Ring** schrumpft im Takt und blitzt.
3. **Loslassen beim Blitz** → **Blitzstart**: mehr Wucht beim Rollen (gut ×1,3 · perfekt ×1,6, Blitz-Schweif, „BLITZ!“).
   **Doch nicht?** Finger zurück zum Startpunkt → Linie grau, ↩, Wesen leuchtet → loslassen = **zurückgelegt**, der Zug bleibt.
4. Wird es knapp an einer Platte → **Zeitlupe** (Kamera rückt ran, Rand dunkelt ab).
5. Liegt die Kugel auf einer Platte → **Plopp-Ring**. **Tippen, wenn er die Kugel berührt** → **Super-Plopp**:
   Plopp-Stern ⭐ +30 (gut) / +60 (perfekt) Kraft, solange das Wesen steht. Ohne Tipp ploppt es normal.

Die Eule zeigt ihre Drall-Stufe ~0,7 s bevor sie greift (Plakette oben rechts + ihre Kugel dreht sich).

**Modus** (Einrichtung, gemerkt bei *Wie letztes Mal*): **Leicht** = breite Zeitfenster, ganze Bahn mit Zielkreis,
zarter Kreis zeigt die Ablage-Zone · **Normal** = knapper, nur die erste Sekunde der Bahn, kein Zielkreis.
Die Eule würfelt ihre Güte (leicht: meist normal, schlau: oft perfekt) – Ringe und Blitz sieht man auch bei ihr.

## Wo drehe ich was? (ohne Programmieren)

| Was | Datei |
|---|---|
| Drall-Stufen (`SPIN_STEPS`), Dreh-Tempo der Anzeige, Zeitfenster der Tricks, Wucht, Plopp-Stern, Bahn-Punkte je Modus | `config/tricks.ts` |
| Physik, Wurfstärke, Ablage-Zone (`THROW.putBack`), Boni, müde (`tiredPerHeart`), Platten zum Sieg, Herzen, Eule (Würfel, Konter), Pausen, Zeitlupe | `config/balance.ts` |
| Wesen (Name, Element, Kraft/Tempo/Drall, Fähigkeit), Start-Teams | `config/creatures.ts` |
| Fähigkeiten: Name, Symbol, Erklärung (Wirkung kommt in E3) | `config/abilities.ts` |
| Spielfeld: Größe, Startplätze, Lage und Art der Platten (`el1`/`el2`/`shield`) | `config/arena.ts` |
| Element-Farben, Namen, wer wen schlägt, Merksätze | `config/elements.ts` |
| Bilder der Wesen | Datei `art/creatures/<id>.webp` (oder `.png`) ablegen |
| 3D-Modelle der Wesen | Datei `art/models/<id>.glb` ablegen – ersetzt das Bild in der Arena |

Fehlt ein Bild, zeichnet das Spiel einen Platzhalter. Neue Dateien werden automatisch gefunden.

**Lokal tunen:** Im Dev-Modus steht die laufende Partie in der Browser-Konsole als `window.wirbel`
(z. B. `wirbel.state`, `wirbel.setSpin(4)`, `wirbel.grab()`, `wirbel.aimAt(0.7, -Math.PI / 2)`, `wirbel.release()`, `wirbel.ploppTap()`;
Team-Wahl: `wirbelTeam.tap('pustel')`, `wirbelTeam.confirm()`).
Im Live-Build gibt es das nicht.

## Aufbau (Atomic Design, Dateien ideal ~200, max. 500 Zeilen)

- `model/` – reine Spiel-Logik ohne Grafik/Uhr, mit Node-Tests (`*.test.ts`):
  - `match.ts` Ablauf (werfen → rollen → settle → Plopp-Ring → plopp → Kampf → nächster Zug), `physics.ts`, `rules.ts`
  - `tricks.ts` Güte aus Millisekunden (Blitzstart, Super-Plopp), Drall-Stufen, Eulen-Timing
  - `teams.ts` Team-Wahl: rein/raus, Anführer, Zufall, Eulen-Draft (Konter)
  - `resolve.ts` `cloneMatch` + `resolveThrow`: einen Zug komplett nachrechnen – **Spiel und Eule nutzen dieselben Bausteine**
  - `owl.ts` Eule (würfelt Güte zuerst, plant dann mit `resolveThrow`), `seed.ts` Zufall mit Startwert, `slowmo.ts`, `tips.ts`
- `play/` – `MatchController` (Takt, Ringe, Pausen, Zeitlupe, Eule – misst die Zeit, gibt nur Güten 0/1/2 in die Partie),
  `driver.ts` (`ArenaDriver`-Schnittstelle + alle Ereignisse), `teamDraft.ts` (Team-Wahl + Eulen-Draft), `lastTeam.ts`, React-Hooks, Texte
- `scene/` – three.js-Arena in kleinen Bausteinen: Bühne, Platten, Klapp-Kugel, Wesen, Funken, Zielhilfe mit Spann-Ring, Drall-Drehung und Ablage-Zone,
  `trickLayer` (Plopp-Ring, Sterne, Schriftzüge, Vignette), `sling` (Finger → Partie)
- `art/` – Bilder/Modelle + Platzhalter-Zeichner
- `components/` – React: Arena-Leinwand, Drall-Rad (+ Eulen-Plakette), Wesen-Karte/-Leiste, Kopfzeile, Kampf mit Element-Duell,
  Spielbildschirm; `components/team/` Team-Wahl (Karten, Plätze, Element-Rad, Enthüllung)
- `WirbelwesenGame.tsx` – hängt sich ins Brettspiel-Gerüst (Lobby, Eule + Modus wählen, Team-Wahl, Partie, Sieger, Sticker, Nochmal)

## Ereignisse fürs Tutorial („Übungswiese“)

Jede lernbare Aktion kommt als Ereignis über `match.on(fn)` (Typ `DriverEvent`) bzw. `draft.on(fn)` (Typ `TeamEvent`, Team-Wahl).
Seite 0 = du, 1 = Gegner.

| Aktion | Ereignis |
|---|---|
| Drall-Stufe gesetzt | `{ type: 'spinSet', side, step, spin }` (step = Index in `SPIN_STEPS`, spin = −1 … 1; auch die Eule) |
| Greifen | `{ type: 'grab', side }` |
| Zurücklegen | `{ type: 'putBack', side, pulled }` (pulled = Finger war draußen und kam zurück, nicht nur angetippt) |
| Wurf + Blitzstart-Güte | `{ type: 'throw', side, unit, start, spin }` (start 0/1/2) |
| Plopp-Güte, auf welcher Platte | `{ type: 'plopp', body, grade, plate }` (grade 0/1/2) |
| Kampf beginnt (inkl. Element-Vorteil) | `{ type: 'battle', battle }` mit `battle.advantage` (Seite oder null), `battle.power[].bonuses` |
| Kampf-Ergebnis / Platte erobert | `{ type: 'plateWon', plate, side, exhausted, battle }` |
| Team: rein / raus / Anführer / Zufall oder letztes | `teamPick` · `teamDrop` · `leader` · `teamSet` (alle mit `team`) |
| Teams fertig (nach dem Eulen-Draft) | `{ type: 'teamsReady', teams, leaders }` |

Außerdem: `flash` (Spann-Ring blitzt), `ring` (Plopp-Ring startet), `slowmo`, `miss`, `pushedOut`, `recall`, `turn`, `over`.

Härtungen bleiben: nur ein Finger zählt, Pause im Hintergrund (auch mitten im Plopp-Ring – er startet danach neu),
Notbremse nach 20 s, Neuaufbau bei Grafik-Fehlern, `frameWatch` senkt die Auflösung auf schwachen Tablets.
„Bewegung reduzieren“: Zeitlupe nur 0,6×, keine Kamerafahrt, kein Wackeln.

## 🎓 Übungswiese (Tutorial)

Lobby → **🎓 Üben** (ohne Stern: „Neu hier? Erst üben!“) → Karte mit 8 Stationen → Lektion mit Trainerin **Funzel** (Glimmling).
Weiter geht es nur mit dem echten Ereignis; nach 2 Fehlversuchen oder 8 s Pause kommt ein Tipp. Eule passiv (`MatchOptions.passive`),
Übungs-Gegner stehen auf Platten (`tutorial/setup.ts`). Sterne je Konto in localStorage, alle 8 → Sticker „Übungs-Meister“ 🎓.
Ablauf: `tutorial/runner.ts` (Node-Tests) · Daten: `tutorial/lessons/*.ts` · Anzeige: `tutorial/components/`.

**Neue Lektion in 3 Schritten**
1. Datei `tutorial/lessons/<name>.ts` anlegen (Vorlage: `ziehen.ts`): `id`, `titel`, `icon`, `intro`, `lob`, `setup`, `schritte`
   (je Schritt `sagen` ≤ 8 Wörter, `zeigen`, `hervorheben`, `bis`, `tipp`, optional `fehler`/`zurueck`; Bausteine in `lessons/helpers.ts`).
2. In `tutorial/lessons/index.ts` in `LESSONS` eintragen (Reihenfolge = Pfad).
3. In `tutorial/lessons.test.ts` ein Skript mit echten Ereignissen ergänzen, `npm test`.

## Später andocken

- **Online-Duell** (jeder am eigenen Gerät): Ein Wurf ist ein festes Datenpaket
  (`Throw` = Wesen, Stärke, Winkel, Drall, `start`, `kick`, `plopp`, `mega`; alte Würfe ohne Tricks gelten weiter).
  Jedes Gerät misst die Güte nach *seinem* Modus; der Wurf wird nach dem Plopp komplett gesendet, das andere Gerät rechnet
  mit `resolveThrow` nach. Eine zweite `ArenaDriver`-Umsetzung (Online statt Eule) reicht für die Arena.
- **Nächste Etappen** (siehe Spieldesign § 12): E3 Fähigkeiten · E4 Arenen & Platten · E5 Kick & Mega · E6 Show.
