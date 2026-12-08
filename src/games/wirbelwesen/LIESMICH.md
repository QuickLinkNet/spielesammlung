# 🌀 Wirbelwesen – Testversion

Kugel schleudern, Drall geben, plopp: Wesen kämpfen um Kraftplatten. Gegen die Eule (leicht/schlau).
Spieldesign (MVP, 6 Etappen): `docs/wirbelwesen-spieldesign.md` · Pitch: `docs/pitch-wirbelwesen.md`
(lokal außerdem: Todo `docs/wirbelwesen-todo.md`, Ur-Prototyp `prototypes/wirbelwesen-3d.html`)

**Stand: Etappe E1 „Wurf-Gefühl“** – Timing-Tricks, Modus Leicht/Normal, Zeitlupe.

## So wird geworfen (E1)

1. **Finger aufs Feld** → der Drall-Zeiger rastet ein (🔒, Klick). Der Drall ist jetzt fest.
2. **Zurückziehen** → Bahn-Punkte mit Kurve. Ein goldener **Spann-Ring** schrumpft im Takt auf die Kugel zu und blitzt.
3. **Loslassen beim Blitz** → **Blitzstart**: mehr Wucht beim Rollen (gut ×1,3 · perfekt ×1,6, Blitz-Schweif, „BLITZ!“).
4. Wird es knapp an einer Platte → **Zeitlupe** (Kamera rückt ran, Rand dunkelt ab).
5. Liegt die Kugel auf einer Platte → **Plopp-Ring**. **Tippen, wenn er die Kugel berührt** → **Super-Plopp**:
   Plopp-Stern ⭐ +30 (gut) / +60 (perfekt) Kraft, solange das Wesen steht. Ohne Tipp ploppt es normal.

**Modus** (Einrichtung, gemerkt bei *Wie letztes Mal*): **Leicht** = breite Zeitfenster, langsames Pendel,
ganze Bahn mit Zielkreis · **Normal** = knapper, nur die erste Sekunde der Bahn, kein Zielkreis.
Die Eule würfelt ihre Güte (leicht: meist normal, schlau: oft perfekt) – Ringe und Blitz sieht man auch bei ihr.

## Wo drehe ich was? (ohne Programmieren)

| Was | Datei |
|---|---|
| Zeitfenster der Tricks, Pendel-Tempo, Wucht, Plopp-Stern, Bahn-Punkte je Modus | `config/tricks.ts` |
| Physik, Wurfstärke, Boni, Platten zum Sieg, Herzen, Eule (inkl. Würfel für ihre Tricks), Pausen, Zeitlupe | `config/balance.ts` |
| Wesen (Name, Element, Kraft/Tempo/Drall) und Teams | `config/creatures.ts` |
| Spielfeld: Größe, Startplätze, Lage und Art der Platten | `config/arena.ts` |
| Element-Farben, Namen, wer wen schlägt | `config/elements.ts` |
| Bilder der Wesen | Datei `art/creatures/<id>.webp` (oder `.png`) ablegen |
| 3D-Modelle der Wesen | Datei `art/models/<id>.glb` ablegen – ersetzt das Bild in der Arena |

Fehlt ein Bild, zeichnet das Spiel einen Platzhalter. Neue Dateien werden automatisch gefunden.

**Lokal tunen:** Im Dev-Modus steht die laufende Partie in der Browser-Konsole als `window.wirbel`
(z. B. `wirbel.state`, `wirbel.grab()`, `wirbel.aimAt(0.7, -Math.PI / 2)`, `wirbel.release()`, `wirbel.ploppTap()`).
Im Live-Build gibt es das nicht.

## Aufbau (Atomic Design, Dateien ideal ~200, max. 500 Zeilen)

- `model/` – reine Spiel-Logik ohne Grafik/Uhr, mit Node-Tests (`*.test.ts`):
  - `match.ts` Ablauf (werfen → rollen → settle → Plopp-Ring → plopp → Kampf → nächster Zug), `physics.ts`, `rules.ts`
  - `tricks.ts` Güte aus Millisekunden (Blitzstart, Super-Plopp), Drall-Pendel, Eulen-Timing
  - `resolve.ts` `cloneMatch` + `resolveThrow`: einen Zug komplett nachrechnen – **Spiel und Eule nutzen dieselben Bausteine**
  - `owl.ts` Eule (würfelt Güte zuerst, plant dann mit `resolveThrow`), `seed.ts` Zufall mit Startwert, `slowmo.ts`, `tips.ts`
- `play/` – `MatchController` (Takt, Ringe, Pausen, Zeitlupe, Eule – misst die Zeit, gibt nur Güten 0/1/2 in die Partie),
  `driver.ts` (`ArenaDriver`-Schnittstelle), React-Hooks, Texte
- `scene/` – three.js-Arena in kleinen Bausteinen: Bühne, Platten, Klapp-Kugel, Wesen, Funken, Zielhilfe mit Spann-Ring,
  `trickLayer` (Plopp-Ring, Sterne, Schriftzüge, Vignette), `sling` (Finger → Partie)
- `art/` – Bilder/Modelle + Platzhalter-Zeichner
- `components/` – React: Arena-Leinwand, Drall-Zeiger, Wesen-Karte/-Leiste, Kopfzeile, Kampf, Spielbildschirm
- `WirbelwesenGame.tsx` – hängt sich ins Brettspiel-Gerüst (Lobby, Eule + Modus wählen, Sieger, Sticker, Nochmal)

Härtungen bleiben: nur ein Finger zählt, Pause im Hintergrund (auch mitten im Plopp-Ring – er startet danach neu),
Notbremse nach 20 s, Neuaufbau bei Grafik-Fehlern, `frameWatch` senkt die Auflösung auf schwachen Tablets.
„Bewegung reduzieren“: Zeitlupe nur 0,6×, keine Kamerafahrt, kein Wackeln.

## Später andocken

- **Online-Duell** (jeder am eigenen Gerät): Ein Wurf ist ein festes Datenpaket
  (`Throw` = Wesen, Stärke, Winkel, Drall, `start`, `kick`, `plopp`, `mega`; alte Würfe ohne Tricks gelten weiter).
  Jedes Gerät misst die Güte nach *seinem* Modus; der Wurf wird nach dem Plopp komplett gesendet, das andere Gerät rechnet
  mit `resolveThrow` nach. Eine zweite `ArenaDriver`-Umsetzung (Online statt Eule) reicht für die Arena.
- **Nächste Etappen** (siehe Spieldesign § 12): E2 Elemente & Team · E3 Fähigkeiten · E4 Arenen & Platten · E5 Kick & Mega · E6 Show.
