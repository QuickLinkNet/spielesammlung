# Spielewelt – Master-Design

Das Regelwerk für jedes Spiel der Spielewelt. Neue Spiele werden daran gemessen.
Zielgruppe: Thea (7) und Emil (5), Eltern spielen mit. Geräte: Tablets, Handys, PC.

---

## 1. Die fünf Grundgesetze

1. **Jeder am eigenen Gerät.** Mehrspieler heißt online: jedes Kind an seinem Tablet,
   Eltern am Handy oder PC. Nie zwei Kinder an einem Gerät. Allein spielen geht immer –
   gegen die Eule 🦉 oder ganz ohne Gegner.
2. **Lobby zuerst.** Spiel antippen → *Wie letztes Mal* · *Neues Spiel* · *Online* ·
   offene Spiele. Einstellungen erst danach.
3. **Lesen ist kein Muss.** Alles Wichtige hat ein Bild oder Symbol; Wörter werden
   vorgelesen (🔊). Ein 5-Jähriger muss jedes Spiel ohne Hilfe starten können.
4. **Jeder Tipp antwortet sofort.** Innerhalb von 100 ms: Ton + Bewegung.
   Nichts fühlt sich tot an.
5. **Niemand wird bestraft.** Fehler sind freundlich (weicher Ton, Lösung zeigen),
   es gibt immer ein *Nochmal*. Verlieren gegen die Eule: „Diesmal schaffst du es!“

## 2. Spielgefühl („Juice“)

| Moment | Antwort |
|---|---|
| Antippen | `pop`-Ton, kurzes Eindrücken (scale 0.94) |
| Richtig / geschafft | `right`-Ton, Hüpfer, Funkeln |
| Falsch | `wrong`-Ton (freundlich), sanftes Wackeln, Lösung zeigen |
| Runde gewonnen | `win`-Fanfare, Siegerbild, Sticker |
| Neue Stufe | `levelUp`, Glitzer-Sticker |
| Etwas Neues entdeckt | eigener Jingle, große Einblendung, Sticker |

Bewegungen: weich und federnd (`cubic-bezier(0.3, 1.3, 0.5, 1)`), 150–500 ms.
`prefers-reduced-motion` wird respektiert.

## 3. Look

- **Farben:** die Tokens aus `src/styles/global.css` – Lila als Leitfarbe,
  Mint = Erfolg, Gelb = Hinweis, freundliches Rot nur sparsam. Jeder Spieler hat
  *seine* Farbe (Konto), sie markiert alles, was ihm gehört.
- **Formen:** große Rundungen (`--radius-lg/xl`), dicke weiße Ränder, „Knopf-Schatten“
  nach unten (`--shadow-card`) – alles sieht drückbar aus.
- **Schrift:** rund (`--font`), groß, wenig Text.
- **3D-Spiele:** Low-Poly, weiche Pastellfarben, warmes Licht, keine Texturen nötig.
  Figuren sind eigene Entwürfe aus einfachen Formen (Kugeln, Kegel, Würfel).
- **Tippflächen:** mindestens 48 px (`--tap-min`), Spielknöpfe eher 64–88 px.

## 4. Aufbau eines Spiels

```
src/games/<id>/
  <Name>Game.tsx      Einstieg (default export, GameProps) – Lobby → Setup → Runde
  model/              reine Logik ohne React, mit *.test.ts (node --test)
  components/         Atome/Moleküle des Spiels (je Datei < 200 Zeilen)
  modes/ | online/    Runde allein, Runde online
api/src/Games/<Name>Engine.php   nur bei Online-Modus (Server prüft jeden Zug)
```

Bausteine nutzen statt neu bauen: `GameLobby`, `LevelGame` (Stufen wachsen mit),
`BoardGame` (Gegner + Eule), `GameHud`, `GameResult`, `AnswerGrid`, `RoundStickers`.
Jedes Spiel bekommt eine **Album-Seite** in `src/stickers/catalog.ts`.

## 5. Online-Regeln

- Der Server ist die Wahrheit (`GameEngine`), Geräte fragen per Polling ab.
- Takt: 700 ms im Spiel, 1,5 s im Warteraum, 2 s auf dem Ergebnisbild.
- Neu zeichnen nur bei neuer Raum-Version.
- Wer einen Zug macht, sieht ihn sofort (Antwort des Servers), die anderen
  spätestens nach einem Takt.
- Sticker gibt jedes Gerät nur seinem eigenen Konto – keine doppelten.

## 6. Leistungsbudget (Lehren aus der Härtung)

- Kein Dauer-Neuzeichnen: Zustand nur ändern, wenn sich wirklich etwas ändert.
- Keine teuren CSS-Filter über große Flächen.
- 3D: Pixeldichte höchstens 1,5, Schatten nur wo nötig, ~30 Bilder/s im Ruhezustand,
  Szene beim Verlassen vollständig freigeben (`dispose`), Pause im Hintergrund.
- Ton-Chip schläft nach Stille, App lädt nach langer Pause frisch.

## 7. Fahrplan

| Spiel | Art | Allein | Online | Stand |
|---|---|---|---|---|
| 🏝️ Wunderinsel | Bauen & Entdecken (3D) | ✓ Insel bleibt gespeichert | ✓ zusammen bauen | neu |
| ⛄ Schneemann-Raten | Wörter raten | ✓ gegen die Eule | ✓ einer denkt, die anderen raten | neu |
| 🕰️ Uhr-Profi | Uhr lesen lernen | ✓ Stufen wachsen mit | – | neu |
| 🌀 Wirbelwesen | Schnipp-Kampf (3D) | ✓ gegen die Eule | geplant | Prototyp |
