# 🌀 Wirbelwesen – Testversion

Team wählen, Kugel schleudern, Drall geben, plopp: Wesen kämpfen um Kraftplatten. Gegen die Eule (🐣 Küken / 🦉 Eule / 🦉🎓 schlau)
oder **online zu zweit**, jeder am eigenen Gerät (unten).
Spieldesign (MVP, 6 Etappen): `docs/wirbelwesen-spieldesign.md` · Pitch: `docs/pitch-wirbelwesen.md`
(lokal außerdem: Todo `docs/wirbelwesen-todo.md`, Ur-Prototyp `prototypes/wirbelwesen-3d.html`)

**Stand: Etappe E3 „Fähigkeiten“** (auf E1 „Wurf-Gefühl“ + E2 „Elemente & Team“) – alle 12 Fähigkeiten wirken,
mit Popups, Bonus-Zeilen im Kampf, Immunität, Eulen-Wertung und Balance-Test; dazu 6 Elemente, 12 Wesen, Team-Wahl mit Anführer,
Element-Platten, müde, Drall-Rad, Zurücklegen, Element-Duell im Kampf.
Dazu (Dez. 2026) Regeln gegen das Im-Kreis-Schubsen: **Wurf-Zähler + Schlussgong mit Boccia-Finale**, **nur ein Wesen zurück** (unten;
Erobern gab es kurz, es wurde nach dem Spieltest durch das Boccia-Finale ersetzt)
und das **Online-Duell** (Draft im Wechsel, Gegnerwurf als Wiederholung).
Fix-Runde nach dem Spieltest (Dez. 2026): **Küken-Eule**, **Tipp = Orakel**, Balance nachgemessen, Zurück-Nachfrage, Team-Tausch,
größerer Wurf-Zähler, Handy-Ziehen großzügiger, Übungswiese mit Pfad-Linie und Hilfen erst ab Lektion 7 (unten).

## Eulen-Stufen (`config/balance.ts` → `OWL`)

| Stufe | Bild | Für wen | Kurz |
|---|---|---|---|
| `kueken` Küken-Eule | 🐣 | die Jüngsten (≈ 5 J.) | probiert 9 Würfe, wählt grob aus den besten 3, wirft wackelig (±0,10 rad, ±12,5 % Stärke), kaum Tricks, zufälliges Team |
| `leicht` Eule | 🦉 | Grundschule | wie bisher |
| `schlau` Schlaue Eule | 🦉 + 🎓 | Große | wie bisher (kontert, bewertet Fähigkeiten) |

Gemessen mit dem **Kind-Modell** (`model/kidSim.ts`: denkt wie die leichte Eule, trifft ±0,25 rad / ±30 % Stärke, kaum Tricks):
Kind gegen Küken **50 %** (500 Partien, mit Boccia-Finale; vorher mit Erobern 49 %), gegen leicht deutlich weniger. Test: `model/kidSim.test.ts`.
Auswahl im gemeinsamen Brettspiel-Gerüst: `BoardGame setup.owls` (nur Wirbelwesen bietet `kueken` an; andere Spiele behandeln es wie leicht).
Die Übungs-Eule (Übungswiese) ist unverändert passiv und nutzt keine Stufe.

## Regeln: Platten holen und Partie-Ende

- **Kampf:** Stehen beide Seiten auf einer Platte → Kräftemessen. Sieger holt die Platte **sofort** (Kampf-Platte), Verlierer −1 ♥.
- **3 Kampf-Platten** = sofort gewonnen.
- **Allein auf einer Platte** passiert nichts sofort – kein Erobern mehr. Aber: so eine Platte **zählt im Boccia-Finale**.
  Darum **leuchtet** jede freie Platte, auf der nur eine Seite steht, dezent in deren Farbe (Glühen am Rand, unter Bahn-Punkten,
  Orakel-Schildern und Plopp-Ring), und im Kopf steht klein **„📍 jetzt 2 : 1“** = so stünde das Finale gerade.
- **Wurf-Zähler:** 9 Würfe je Seite (Kugeln unter dem Namen im Kopf), Zurücklegen zählt nicht. „Noch 3!“, „Letzter Wurf!“ –
  beim eigenen letzten Wurf mit Ziel: „Letzter Wurf – schubs ihn runter! 💥“ (Gegner steht allein auf einer Platte) bzw.
  „Letzter Wurf – stell dich auf eine Platte! 📍“. Keine Würfe mehr → Zug wird übersprungen.
- **Beide leer → Schlussgong + Boccia-Finale:** Jede noch freie Platte, auf der nur Wesen EINER Seite stehen, zählt für diese Seite.
  Ergebnis = Kampf-Platten + gezählte Platten, mehr gewinnt. Gleichstand → mehr Herzen gesamt → wer den letzten Kampf gewonnen hat
  → wer NICHT angefangen hat (es gibt immer einen Sieger). **Als Show:** „🔔 GONG!“ → die Platten werden nacheinander ausgezählt
  (Platte blitzt, Punkt fliegt zur Seite, Ton, „📍 Punkt für dich! 2 : 1“) → Siegerbildschirm mit Grund („🔔 Boccia-Finale! 3 : 2“).
  Takt in `config/balance.ts` → `TIMING.finale`. Im Modell: `model/finale.ts` (`finaleOwner`, `finaleCount`, `finaleStanding`, `gongWinner`);
  `s.score` sind nur Kampf-Platten, der Grund trennt `battles` und `counted`.
- **Kraft sichtbar:** Hand-Karte zeigt „💪 350“ = Kraft inkl. müde (Chip „😴 −30“ je fehlendem Herz), Team-Wahl-Karten die Grundkraft.
  **Kampf-Orakel:** Im eigenen Zug beim Zielen steht am vorderen Rand jeder freien Platte ein Schild fürs gewählte Wesen –
  Gegner drauf: „🌱 350 ⚔️ 310 🌟“ in 🟢 ✓ gewinnst · 🟡 ⭐ „Mit Super-Plopp!“ · 🔴 ✗ zu stark; leer: „+100 🌱“, „🛡️ +80 wer zuerst“ oder „📍 zählt am Ende“.
  Gleiche Rechnung wie der echte Kampf (`model/oracle.ts` nutzt `champion`/`powerOf`/`winnerOf`: gedachtes Wesen kommt als Letztes an, ohne Super-Plopp).
- **Hand leer:** nur **ein** Wesen kommt zurück (bevorzugt eins, das sich eine Platte mit einem Kollegen teilt, sonst das zuerst gelandete).
- Übungswiese: Wurf-Zähler aus (kein Finale) – außer Lektion 10 „Boccia-Finale“.

**Warum Boccia-Finale statt Erobern (Spieltest Dez. 2026):** Erobern (allein einen Gegnerzug überstehen → Platte) war zu stark und belohnte
Ausweichen: jeder warf auf seine eigene Platte, eroberte still, keiner kämpfte. Jetzt bringt nur Kampf sofort eine Platte; wer allein steht,
muss bis zum Gong stehen bleiben – das macht Rausschubsen und Draufrollen wertvoll. Das Endlos-Problem löst weiter der Wurf-Zähler.

## Kampf-Show: die Waage (Dez. 2026)

Kämpfe sind das Herz des Spiels – darum ist das Kampf-Fenster eine **Wippe-Waage**, die man ohne Rechnen versteht:
links dein Wesen, rechts der Gegner, Balken in der Mitte.
1. **Gleich zu Beginn** steht je Seite der Grundkraft-Klotz („💪 320“), Abzüge für müde hängen schon als **Luftballon** dran („😴 −30“) –
   der Wert unten stimmt also von Anfang an.
2. Dann **fallen die Boni einzeln** als Klötze, beide Seiten im Wechsel (feste Reihenfolge: Platte, Element, Zuerst da, ⭐ Super-Plopp, 🔥 Mutflamme,
   🔆 Leuchtkrone), mit „Plopp“-Ton; **❗ Buh!** kommt als Luftballon (Ton „tick“). Bonus-Klötze werden breiter, je mehr sie wert sind;
   der Grundkraft-Klotz wird höher. Der Balken neigt sich nach jedem Klotz.
3. Am Ende **kippt** die Waage ganz zum Sieger, der jubelt, der Verlierer **ploppt weg** („Plopp!“). Element-Duell fliegt weiter darüber.

**Antippen** des Kampf-Fensters springt sofort zum nächsten Schritt. Gegen die Eule, online (Wiederholung) und in der Übungswiese dieselbe Show.
„Bewegung reduzieren“: alle Klötze auf einmal, ohne Fallen und Wegfliegen. Handy quer: kompakter, ohne Merksatz.
Rechnung in `model/scale.ts` (`sideBlocks`, `dropOrder`, `weightAt`, `tiltOf`, `battleStepDelay`; Test: Summe der Klötze = `powerOf`),
Anzeige in `components/battle/` (`Scale`, `Tower`, `Block`, `useScaleShow`). Takt in `config/balance.ts` → `TIMING.battle`
(gesamt ≈ 3,4–4,4 s, vorher 3,4 s). Das Boccia-Auszählen steckt jetzt in `play/finaleShow.ts` (Platz für `hurryBattle` im `MatchController`).

## Vor der Partie: Team-Wahl (E2)

- 12 Karten in 6 Element-Spalten. **Antippen = ins Team, nochmal = raus.** Platz 1 = **Anführer 👑** (Platz antippen = wird Anführer).
- Der Anführer färbt **deine Element-Platten** (`el1`, vorn links + hinten links, mit Fähnchen in deiner Farbe). Die Eule färbt `el2`.
- **Element-Rad** rechts: zwei Kreise 🔥→🌱→💧→🔥 und 🌟→🌙→💨→🌟 – grün „schlägt“, rot „wird geschlagen“. Fähigkeit steht dabei.
- Team voll und ein 4. Wesen angetippt → es **tauscht den letzten Platz** (Anführer bleibt), mit kleinem Plopp.
- 🎲 Zufall · ↩️ Wie letztes Mal (letztes Team je Konto) · **Los!** → die Eule wählt aus den übrigen 9
  (Küken/leicht: zufällig, 3 Elemente · schlau: „Hmm… 🦉“, kontert deinen Anführer und dein 2. Wesen) → Teams enthüllt → Arena.
- Im Kampf: −30 Kraft je fehlendem Herz (😴 müde). Hat eine Seite den Element-Vorteil, fliegt ihr Symbol im Kampf-Fenster hinüber
  und platzt über dem Gegner (**Element-Duell**, mit Merksatz).

## Fähigkeiten (E3)

Wirken von selbst, ohne Knopf. Löst eine aus, ploppt über dem Wesen Symbol + kurzer Satz auf („🎾 Flummi! Hüpft weiter!“),
mit eigenem Ton; ab dem 2. Mal in der Partie nur Symbol + Name, und dieselbe höchstens alle 3,5 s.

| Wesen | Fähigkeit | Wirkung (Zahlen in `config/abilities.ts` → `ABILITY`) |
|---|---|---|
| Flammo | 🔥 Mutflamme | Kampf +20, wenn es als Zweiter zu einem Gegner ploppt |
| Glutkralle | 💥 Glutrempler | rollt 2,6× so schwer, schubst weit |
| Blubbo | 🌊 Schwapp | liegt es ≤ 45 cm neben einer freien Platte, schwappt es drauf (Rettung, vor „daneben“) |
| Wellix | 🎾 Flummi | Bande 1,95 statt 1,65 |
| Blattzahn | ↪️ Superkurve | Drall-Rest nach 1 s 88 % statt 55 % |
| Moosel | 🌳 Wurzelfest | auf einer Platte unschubsbar, **immun** gegen Böe und Platztausch |
| Pustel | ⤴️ Hopser | fliegt über die erste Kugel, die es berührt (0,25 s + bis sie frei ist) |
| Federsaus | 🌬️ Böe | beim Plopp: Gegner ≤ 90 cm werden weggepustet (bis 320 cm/s), dann rollt es nach |
| Glimmi | 🔦 Zielstrahl | Bahn-Punkte bis zum Ende, auch nach Zusammenstößen (nur Anzeige) |
| Strahlhorn | 🔆 Leuchtkrone | steht es auf einer Platte: alle anderen eigenen Wesen +20 im Kampf |
| Huschel | ❗ Buh! | sein Gegner im Kampf −40 |
| Mondpfote | 🔄 Platztausch | daneben? tauscht mit dem nächsten Gegner auf einer Platte (≤ 75 cm), der muss zurück in die Hand |

Kampf-Fähigkeiten fallen als Klotz bzw. Luftballon auf die Waage („🔥 +20“, „❗ −40“, siehe Kampf-Show).
Die schlaue Eule bewertet Fähigkeiten: Team-Wahl nach `ABILITY_PICK`, Wurf mit `ABILITY_JUDGE` (Platztausch, Wurzelfest an umkämpfter Platte,
Leuchtkrone zuerst legen). **Balance-Test** `model/balance.test.ts`: leichte Eule gegen leichte Eule, 400 gesäte Partien, jedes Wesen 35–65 %
(Ziel 40–60 – Grenzen und Begründung stehen im Test). Zum Tunen: `runBalance(n, 'leicht')` aus `model/balanceSim.ts`.

**Balance-Stand (Dez. 2026, nach dem Spieltest):** Siegquote je Wesen (Eule gegen Eule, Zufalls-Teams) leicht **46–56 %** (1500 Partien), schlau **45–56 %** (1000 Partien);
Wind-Anführer 47 % (leicht) / 48 % (schlau). Vorher: leicht 36–63 %, schlau 37–66 % (Moosel oben, Pustel/Blattzahn/Wellix unten),
Wind-Anführer 40 %. Geändert: Moosel 350→320 (Tempo 5, Drall 7), Mondpfote 345→335, Flammo 340→320, Huschel 300→295 · Blattzahn 300→325,
Wellix 290→320, Blubbo 310→320, Strahlhorn 330→340, Pustel 280→315, Federsaus 320→325 (Tempo/Drall je so, dass das Budget passt).
Mit Boccia-Finale (je 500 Partien): leicht **40–58 %**, schlau **43–58 %** – Balance-Test grün (35–65), Ziel 40–60 knapp gehalten.
Werte in `config/creatures.ts` (Budget kraft/10 + tempo + drall = 43–45 bleibt): rohe Kraft wiegt am meisten, deshalb bekamen die
Schwachen Kraft und gaben dafür Tempo/Drall ab, die Starken umgekehrt.

## Tipp! und Hilfen

- **„Tipp!“** auf der Hand-Karte kommt aus derselben Rechnung wie das Kampf-Orakel (`model/tips.ts` → `oracleSign`):
  je Wesen das beste Schild über alle freien Platten – 🟢 gewinnst > 🟡 mit Super-Plopp > Bonus auf leerer Platte > nichts.
  Gleichstand → das vordere Wesen. Kein Tipp, wenn kein Wesen etwas Gutes hat (nie auf ein Wesen mit nur 🔴).
- **Hilfen** (Orakel-Schilder, Tipp, „Ziel: 3 Platten“) hängen an `MatchOptions.hints` (Standard an). Übungswiese: `setup.hilfen`
  (an ab Lektion 7 „Elemente“, davor aus – Lektion 1 zeigt nur Feld, Kugel und Funzel).
- **Zurück mitten in der Partie gegen die Eule** fragt „Wirklich aufhören? 🤔“ mit großen Knöpfen (`MatchScreen confirmBack`,
  Spielewelt-`ConfirmDialog` mit `cancelLabel`/`big`). Online und Übungswiese: ohne Nachfrage (online bleibt der Platz ohnehin).
- **Wurf-Zähler** im Kopf: alle 9 Würfe als Kugeln, geworfene leer; ab „Noch 3!“ orange und pulsierend, der letzte rot.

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

## 🌐 Online-Duell (jeder am eigenen Gerät)

**Ablauf:** Lobby → *Online-Spiel eröffnen* (oder in *Offene Spiele* mitspielen / weiterspielen) → Warteraum → Gastgeber startet →
**Draft im Wechsel** A1, B1, B2, A2, A3, B3 (der Zufall bestimmt A; wer zuletzt wählt = B, **wirft zuerst**).
Antippen zeigt ein Wesen an, *„… nehmen“* wählt es fest; vergebene Wesen sind ausgegraut, der erste Pick ist Anführer 👑.
Dann werden die Teams enthüllt, und es geht in die Arena. Jeder steht **unten**: Sitz 1 sieht die Arena um 180° gedreht
(die Arena ist punktsymmetrisch). Modus Leicht/Normal kommt aus *Wie letztes Mal* gegen die Eule (Standard Leicht).

**Ein Zug:** Eigener Wurf wie gegen die Eule (Drall-Rad, Ziehen, Zurücklegen, Blitzstart, Plopp-Tipp). Erst wenn alles ruht
(Plopp, Böe, Kämpfe, nächster Zug feststeht), schickt das Gerät **Wurf + Endstand + Prüfsumme** an den Server.
Das andere Gerät holt den Wurf per Polling (0,7 s) und spielt ihn mit denselben Bausteinen wie die Eule als **Wiederholung** ab
(Drall-Plakette, Spann-Ring, Plopp-Ring, Popups, Kämpfe). Weicht danach seine Prüfsumme ab (Gleitkomma), übernimmt es den
gesendeten Endstand. Solange der andere dran ist: „🌀 *Name* ist dran …“, das eigene Feld ist gesperrt.
Alle Regeln (Wurf-Zähler, Schlussgong + Boccia-Finale mit Auszählen an beiden Geräten, Fähigkeiten, Elemente) gelten gleich – die Logik in `model/` ist geteilt.

**Server** (`api/src/Games/WirbelwesenEngine.php`) rechnet keine Physik: er prüft Sitz, Reihenfolge und Phase,
speichert Picks, Wurf und Endstand und prüft Plausibilität (Punkte nur steigend, ≤ 3; Wurf-Zähler des Werfers genau −1;
höchstens 9 Würfe je Seite; Ende nur mit passendem Grund – beim Boccia-Finale: Kampf-Platten = Stand,
gezählte + Kampf-Platten ≤ 5, Sieger hat mehr oder der Grund nennt eine Gleichstand-Regel). Ergebnis-Punkte = Kampf- + gezählte Platten.
**Alte Räume** (vor dem Boccia-Finale angefangen) lesen sich noch (alte Platten-Einträge und Gründe werden verstanden), gehaltene Platten
verfallen aber, und ein Gerät mit alter Version kann den Schlussgong nicht mehr melden – nach dem Update beide Geräte neu laden
und laufende Partien am besten neu starten. Sieger + Grund kommen vom werfenden Gerät.

**Weggehen/Wiederkommen:** Zurück-Pfeil = zurück in die Lobby, der Platz bleibt (*Weiterspielen*). Nach Neuladen startet die
Arena aus dem letzten Endstand des Servers. Ohne Netz wird ein Wurf bis zu 40× neu geschickt; lehnt der Server ab, gilt sein Stand.
*Spiel verlassen* schließt den Raum für beide (wie bei allen Online-Spielen). Ende: Siegerbildschirm mit Grund an beiden Geräten,
Sticker, Statistik (Server zählt die Runde), *Nochmal* beim Gastgeber = neuer Draft.

## Wo drehe ich was? (ohne Programmieren)

| Was | Datei |
|---|---|
| Drall-Stufen (`SPIN_STEPS`), Dreh-Tempo der Anzeige, Zeitfenster der Tricks, Wucht, Plopp-Stern, Bahn-Punkte je Modus | `config/tricks.ts` |
| Physik, Wurfstärke, Ablage-Zone (`THROW.putBack`), Zieh-Weg (`dragShare`, mind. `dragMinPx` = 150 px fürs Handy), Boni, müde (`tiredPerHeart`), Platten zum Sieg, Herzen, Eulen-Stufen (`OWL`: kueken/leicht/schlau), Pausen, Zeitlupe | `config/balance.ts` |
| Würfe je Seite bis zum Schlussgong (`SCORING.throwsPerSide`, 9) · wie viel der Eule eine Finale-Platte wert ist (`OWL.*.finale`) · Takt der Auszählung (`TIMING.finale`) | `config/balance.ts` |
| Wurf-Zähler (= Boccia-Finale) an/aus (`Rules`, Standard `FULL_RULES` in `model/match.ts`; Übungswiese: `setup.finale`) | `model/match.ts`, Lektion |
| Wesen (Name, Element, Kraft/Tempo/Drall, Fähigkeit), Start-Teams | `config/creatures.ts` |
| Fähigkeiten: Name, Symbol, Erklärung, Popup-Satz, Ton, alle Wirkungs-Zahlen (`ABILITY`), Eulen-Wertung | `config/abilities.ts` |
| Spielfeld: Größe, Startplätze, Lage und Art der Platten (`el1`/`el2`/`shield`) | `config/arena.ts` |
| Element-Farben, Namen, wer wen schlägt, Merksätze | `config/elements.ts` |
| Bilder der Wesen | Datei `art/creatures/<id>.webp` (oder `.png`) ablegen |
| 3D-Modelle der Wesen | Datei `art/models/<id>.glb` ablegen – ersetzt das Bild in der Arena |
| Online: Pause vor der Wiederholung (`REPLAY_PAUSE`) | `play/OnlineMatch.ts` |
| Online: Neu-Senden ohne Netz (`RETRIES`, alle 1,5 s) | `online/OnlineMatchScreen.tsx` |
| Online: Wartezeit bis zum Siegerbildschirm (`RESULT_DELAY`) | `online/WirbelOnlineRoom.tsx` |
| Online: Draft-Reihenfolge, Prüfungen des Servers (Würfe je Seite, Platten zum Sieg, max. Stärke – **gleich halten mit `config/`**) | `api/src/Games/WirbelwesenEngine.php` |
| Online: Rundung der Prüfsumme (1/10 cm) | `model/snapshot.ts` → `checksum` |

Fehlt ein Bild, zeichnet das Spiel einen Platzhalter. Neue Dateien werden automatisch gefunden.

**Lokal tunen:** Im Dev-Modus steht die laufende Partie in der Browser-Konsole als `window.wirbel`
(z. B. `wirbel.state`, `wirbel.setSpin(4)`, `wirbel.grab()`, `wirbel.aimAt(0.7, -Math.PI / 2)`, `wirbel.release()`, `wirbel.ploppTap()`;
Team-Wahl: `wirbelTeam.tap('pustel')`, `wirbelTeam.confirm()`).
Im Live-Build gibt es das nicht.

## Aufbau (Atomic Design, Dateien ideal ~200, max. 500 Zeilen)

- `model/` – reine Spiel-Logik ohne Grafik/Uhr, mit Node-Tests (`*.test.ts`):
  - `match.ts` Ablauf (werfen → rollen → settle → Plopp-Ring → plopp → Kampf → nächster Zug), `physics.ts`, `rules.ts`
  - `finale.ts` Boccia-Finale (welche Platte zählt für wen, Stand „jetzt“, Schlussgong-Sieger mit Gleichstand-Kette), ein Wesen zurückrufen
  - `tricks.ts` Güte aus Millisekunden (Blitzstart, Super-Plopp), Drall-Stufen, Eulen-Timing
  - `teams.ts` Team-Wahl: rein/raus, Anführer, Zufall, Eulen-Draft (Konter)
  - `resolve.ts` `cloneMatch` + `resolveThrow`: einen Zug komplett nachrechnen – **Spiel und Eule nutzen dieselben Bausteine**
  - `abilities.ts` Fähigkeiten in der Physik (Masse, Bande, Drall, Hopser), `abilityEffects.ts` nach dem Rollen
    (Rettung, Böe, Kampf-Boni, Immunität, Eulen-Wertung), `balanceSim.ts` Eule gegen Eule (für `balance.test.ts`)
  - `oracle.ts` Kampf-Orakel (Schild je Platte) + Hand-Kraft inkl. müde
  - `owl.ts` Eule (würfelt Güte zuerst, plant dann mit `resolveThrow`), `seed.ts` Zufall mit Startwert, `slowmo.ts`, `tips.ts`
- `play/` – `MatchController` (Takt, Ringe, Pausen, Zeitlupe, Eule – misst die Zeit, gibt nur Güten 0/1/2 in die Partie),
  `driver.ts` (`ArenaDriver`-Schnittstelle + alle Ereignisse), `teamDraft.ts` (Team-Wahl + Eulen-Draft), `lastTeam.ts`, React-Hooks, Texte
- `scene/` – three.js-Arena in kleinen Bausteinen: Bühne, Platten, Klapp-Kugel, Wesen, Funken, Zielhilfe mit Spann-Ring, Drall-Drehung und Ablage-Zone,
  `trickLayer` (Plopp-Ring, Sterne, Schriftzüge, Vignette), `finaleLayer` (Glühen der zählenden Platten, Auszählen mit fliegendem Punkt), `oracleLayer` (Kampf-Orakel-Schilder), `sling` (Finger → Partie)
- `art/` – Bilder/Modelle + Platzhalter-Zeichner
- `components/` – React: Arena-Leinwand, Drall-Rad (+ Eulen-Plakette), Wesen-Karte/-Leiste, Kopfzeile, Kampf als Waage (`battle/`) mit Element-Duell,
  Spielbildschirm; `components/team/` Team-Wahl (Karten, Plätze, Element-Rad, Enthüllung)
- `online/` – Online-Duell: `WirbelOnlineRoom` (Warteraum → Draft → Enthüllung → Arena → Sieger), `OnlineDraft`,
  `OnlineMatchScreen` (Arena + „X ist dran …“, sendet Würfe); `play/OnlineMatch.ts` ist der zweite `ArenaDriver`,
  `model/snapshot.ts` Endstand + Prüfsumme + 180°-Drehung zwischen den Sichten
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
| Kampf-Ergebnis / Platte im Kampf geholt | `{ type: 'plateWon', plate, side, exhausted, battle }` |
| Ein Wesen zurück (Hand war leer) | `{ type: 'recall', side, unit }` |
| Zug beginnt / übersprungen (keine Würfe) | `{ type: 'turn', side, left }` (left = Würfe übrig oder null) · `{ type: 'pass', side }` |
| Partie vorbei | `{ type: 'over', winner, reason }` (reason: `plates` · `gong` mit `battles`, `counted`, `tie` · `out`) |
| Boccia-Finale: Platte ausgezählt / fertig | `{ type: 'count', plate, side, total }` · `{ type: 'finaleDone', winner, reason }` (danach Siegerbildschirm) |
| Team: rein / raus / Anführer / Zufall oder letztes | `teamPick` · `teamDrop` · `leader` · `teamSet` (alle mit `team`) |
| Fähigkeit ausgelöst | `{ type: 'ability', ability, side, unit, x, y, target? }` (eins je Auslösen, Physik-Fähigkeiten höchstens 1× je Wurf; target = Gegner bei Platztausch; Zielstrahl beim Greifen) |
| Teams fertig (nach dem Eulen-Draft) | `{ type: 'teamsReady', teams, leaders }` |

Außerdem: `flash` (Spann-Ring blitzt), `ring` (Plopp-Ring startet), `slowmo`, `miss`, `pushedOut`.

Härtungen bleiben: nur ein Finger zählt, Pause im Hintergrund (auch mitten im Plopp-Ring – er startet danach neu;
ein angefangener Eulen-/Gegnerwurf wird beim Pausieren verworfen und danach neu geplant bzw. online als Wiederholung neu gezeigt),
Notbremse nach 20 s, Neuaufbau bei Grafik-Fehlern, `frameWatch` senkt die Auflösung auf schwachen Tablets.
„Bewegung reduzieren“: Zeitlupe nur 0,6×, keine Kamerafahrt, kein Wackeln.

## 🎓 Übungswiese (Tutorial)

Lobby → **🎓 Üben** (ohne Stern: „Neu hier? Erst üben!“) → Karte mit 10 Stationen, verbunden durch eine gestrichelte Pfad-Linie (`PathLine`, geschaffter Anfang grün) (9 = Fähigkeiten: Federsaus pustet Huschel weg · 10 = Boccia-Finale: Blubbo und Huschel stehen schon, 1 : 1, dein letzter Wurf auf eine freie Platte → Gong → Auszählen → 2 : 1) → Lektion mit Trainerin **Funzel** (Glimmling).
Weiter geht es nur mit dem echten Ereignis; nach 2 Fehlversuchen oder 8 s Pause kommt ein Tipp. Eule passiv (`MatchOptions.passive`; mit `misses` wirft sie sichtbar daneben),
ohne Wurf-Zähler – außer `setup.finale` (du 1 Wurf, Eule 0; verloren → nach 1,8 s steht alles neu da), Übungs-Wesen stehen auf Platten
(`setup.gegner`, eigene: `setup.meine`, `tutorial/setup.ts`). Sterne je Konto in localStorage, alle → Sticker „Übungs-Meister“ 🎓 (wer ihn schon hat, behält ihn;
der Stern der alten Lektion „Erobern“ fällt weg – Station 10 „Boccia-Finale“ leuchtet dann als neue).
Ablauf: `tutorial/runner.ts` (Node-Tests) · Daten: `tutorial/lessons/*.ts` · Anzeige: `tutorial/components/`.

**Neue Lektion in 3 Schritten**
1. Datei `tutorial/lessons/<name>.ts` anlegen (Vorlage: `ziehen.ts`): `id`, `titel`, `icon`, `intro`, `lob`, `setup`, `schritte`
   (je Schritt `sagen` ≤ 8 Wörter, `zeigen`, `hervorheben`, `bis`, `tipp`, optional `fehler`/`zurueck`; Bausteine in `lessons/helpers.ts`).
2. In `tutorial/lessons/index.ts` in `LESSONS` eintragen (Reihenfolge = Pfad).
3. In `tutorial/lessons.test.ts` ein Skript mit echten Ereignissen ergänzen, `npm test`.

## Später andocken

- **Online:** Wirbel-Kick/Mega (E5) fließen über `Throw.kick`/`mega` automatisch mit; Server-Prüfung dann ergänzen.
- **Nächste Etappen** (siehe Spieldesign § 12): E4 Arenen & Platten · E5 Kick & Mega · E6 Show.
