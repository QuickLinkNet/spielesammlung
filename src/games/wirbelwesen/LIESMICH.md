# 🌀 Wirbelwesen – Testversion

Kugel schleudern, Drall geben, plopp: Wesen kämpfen um Kraftplatten. Gegen die Eule (leicht/schlau).
Pitch: `docs/pitch-wirbelwesen.md` (lokal außerdem: Todo `docs/wirbelwesen-todo.md`, Ur-Prototyp `prototypes/wirbelwesen-3d.html`)

## Wo drehe ich was? (ohne Programmieren)

| Was | Datei |
|---|---|
| Physik, Wurfstärke, Drall-Tempo, Boni, Platten zum Sieg, Herzen, Eule, Pausen | `config/balance.ts` |
| Wesen (Name, Element, Kraft/Tempo/Drall) und Teams | `config/creatures.ts` |
| Spielfeld: Größe, Startplätze, Lage und Art der Platten | `config/arena.ts` |
| Element-Farben, Namen, wer wen schlägt | `config/elements.ts` |
| Bilder der Wesen | Datei `art/creatures/<id>.webp` (oder `.png`) ablegen |
| 3D-Modelle der Wesen | Datei `art/models/<id>.glb` ablegen – ersetzt das Bild in der Arena |

Fehlt ein Bild, zeichnet das Spiel einen Platzhalter. Neue Dateien werden automatisch gefunden.

**Lokal tunen:** Im Dev-Modus steht die laufende Partie in der Browser-Konsole als `window.wirbel`
(z. B. `wirbel.state`). Im Live-Build gibt es das nicht.

## Aufbau (Atomic Design, Dateien < 210 Zeilen)

- `model/` – reine Spiel-Logik ohne Grafik/Zeit, mit Node-Tests (`match.test.ts`): Physik, Regeln, Ablauf, Eule, Tipp
- `play/` – `MatchController` (Takt, Pausen, Eule; `ArenaDriver`-Schnittstelle), React-Hooks, Texte
- `scene/` – three.js-Arena in kleinen Bausteinen: Bühne, Platten, Klapp-Kugel, Wesen, Funken, Zielhilfe
- `art/` – Bilder/Modelle + Platzhalter-Zeichner
- `components/` – React: Arena-Leinwand, Drall-Zeiger, Wesen-Karte/-Leiste, Kopfzeile, Kampf, Spielbildschirm
- `WirbelwesenGame.tsx` – hängt sich ins Brettspiel-Gerüst (Lobby, Eule wählen, Sieger, Sticker, Nochmal)

## Später andocken

- **Online-Duell** (jeder am eigenen Gerät): Würfe sind deterministisch (`Throw` = Wesen, Stärke, Winkel, Drall).
  Server muss nur Würfe weiterreichen und Reihenfolge prüfen; jedes Gerät rechnet gleich nach.
  Eine zweite `ArenaDriver`-Umsetzung (Online statt Eule) reicht für die Arena.
- **Sammeln & Wachsen** (Etappe 3): Teams aus `config/creatures.ts` durch die eigene Sammlung ersetzen.
