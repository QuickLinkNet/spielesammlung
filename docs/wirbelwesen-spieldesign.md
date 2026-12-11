# 🌀 Wirbelwesen – Spieldesign für den MVP

> SpielMaster3000 · Stand 08.12.2026 · Grundlage: Testversion (b0e2f1a, 46f72ae), `pitch-wirbelwesen.md`, `MASTER-DESIGN.md`,
> Design-Board „Mondwirbel Pop Deluxe“. **Nur Design, kein Code.** Alle Zahlen sind Startwerte für `config/`.

**Auf einen Blick**
- **6 Elemente** in zwei Kreisen (Natur 🔥🌱💧 · Himmel 🌟🌙💨), **12 Wesen** mit je einer Fähigkeit, Team-Wahl mit Anführer.
- **Drall-Rad** (5 Stufen, vor dem Greifen) + **3 Timing-Tricks:** Blitzstart (loslassen) · Wirbel-Kick (im Rollen halten) · Super-Plopp (beim Aufploppen tippen).
- **Zurücklegen:** Finger zurück zum Startpunkt und loslassen = kein Wurf, der Zug bleibt.
- **4 Arenen:** Mondwiese, Kristallsee, Sternsand-Bucht, Wirbelwerk – Eis, Sand, Wirbelwind, Bumper, Drehscheibe, Teleport.
- **8 Platten-Arten** (5 Kraftplatten + 3 Trickfelder), jede mit eigenem Symbol.
- **Wow:** Zeitlupe, Wirbel-Sterne → Mega-Wirbel, Kombos, Publikum, Finale.
- **Deterministisch:** Ein Wurf bleibt ein festes Datenpaket. Die Eule rechnet mit derselben Physik.

## 1. Pitch & Wow-Momente

**Pitch:** Wirbelwesen ist ein Schnipp-Kampf in leuchtenden Nacht-Arenen. Du schleuderst deine Wesen in ihren Wirbelkugeln los, lenkst sie mit Timing-Tricks und lässt sie auf Kraftplatten aufploppen.
Jede Arena spielt sich anders, und jedes der 12 Wesen hat eine eigene kleine Fähigkeit.
Wer im richtigen Moment loslässt, hält und tippt, schafft Blitzstart, Wirbel-Kick und Super-Plopp. Mit drei Wirbel-Sternen gibt es den **Mega-Wirbel**, und die ganze Arena jubelt.

| # | Wow-Moment | Was passiert |
|---|---|---|
| 1 | **Teams enthüllt** | Beide Teams springen gleichzeitig in die Arena. Die schlaue Eule „kontert“ sichtbar („Hmm… 🦉“). |
| 2 | **Arena-Rad** | Ein Rad mit 4 Arena-Bildern dreht sich, klick, die Arena baut sich auf. |
| 3 | **Blitzstart** | Die Schleuder knallt, die Kugel zieht einen goldenen Blitz-Schweif. |
| 4 | **Wirbel-Kick** | Funken laden blau → gold → pink, beim Loslassen gibt es einen Schub-Ring und ein Zischen. |
| 5 | **Zeitlupe** | Kurz vor dem Plopp wird alles langsam, die Kamera rückt näher, das Publikum hält die Luft an. |
| 6 | **Super-Plopp** | Die Kugel öffnet sich wie eine Blüte, ein Stern steigt über dem Wesen auf. |
| 7 | **Fähigkeiten** | Pustel hüpft über eine Kugel. Mondpfote tauscht im Rauch den Platz. Federsaus pustet Gegner weg. |
| 8 | **Arena-Effekte** | Kugeln springen auf dem Trampolin, verschwinden in einem Wirbeltor oder fahren auf der Drehscheibe mit. |
| 9 | **Kräftemessen** | Zwei Lichtstrahlen ringen miteinander, Bonus-Symbole fliegen hinein. Der Sieger jubelt, der Verlierer gähnt. |
| 10 | **Mega-Wirbel** | Eine Riesenkugel, die Druckwelle wirft Gegner von den Platten, die Kamera wackelt. |
| 11 | **Publikum** | Die „Glimmlinge“ (kleine Laternen-Wesen auf den Rängen) jubeln. Bei einer Kombo machen sie eine La-Ola. |
| 12 | **Finale** | Beim Matchball wird das Licht gedämpft, ein Spot leuchtet, Trommelwirbel. Zum Sieg Feuerwerk und Tanz. |

## 2. Ablauf

### 2.1 Eine Partie (2–3 min)
1. **Lobby** (wie immer): *Wie letztes Mal* · *Gegen die Eule* · *Online-Spiel eröffnen* + offene/laufende Online-Partien (seit Dez. 2026).
2. **Einrichtung:** Gegner (Eule leicht/schlau) · **dein Modus** Leicht/Normal (Zeitfenster der Tricks) · Arena *Überraschung* oder fest.
   Team, Modus und Arena liegen in den BoardGame-`options`, so merkt sich *Wie letztes Mal* alles.
3. **Team-Wahl:** 3 aus 12 (§ 4.3). Danach wählt die Eule. Dann werden die Teams enthüllt.
4. **Arena-Rad:** Die erste Partie ist immer *Mondwiese A* (zum Lernen), danach geht es reihum (§ 6).
5. **Neues stellt sich vor:** Alles Neue bekommt beim ersten Auftauchen eine Bildkarte mit Vorlesen 🔊, höchstens 2 pro Partie.
6. **Züge im Wechsel**, bis jemand **3 Platten** hat (Kampf oder **Erobern**, § 2.4), dem Gegner die munteren Wesen ausgehen
   oder beide ihre **9 Würfe** verbraucht haben (**Schlussgong**, § 2.4).
7. **Finale**, sobald jemand 2 Platten hat (§ 10).
8. **Sieg** → Sticker → *Nochmal* (nächste Arena im Rad).

Zielwerte: 12–16 Würfe pro Partie, ein Wurf etwa 7 s, 3–5 Kräftemessen à etwa 3,3 s.

### 2.2 Ein Zug
| # | Du | Das Spiel | Trick |
|---|---|---|---|
| 1 | Wesen-Karte antippen | Karte hüpft, zeigt Element, Werte und Fähigkeit. Der Tipp-Pfeil leuchtet beim passendsten Wesen. | – |
| 2 | *(bei 3 Wirbel-Sternen)* Mega-Knopf | Die Kugel wird groß und glüht | Mega-Wirbel |
| 3 | **Drall-Rad: Stufe antippen** (⟲⟲ ⟲ ● ⟳ ⟳⟳) | Das Wesen dreht sich sichtbar in Richtung und Tempo der Stufe, leises Surren. Die Stufe bleibt gemerkt | Drall |
| 4 | Finger aufs Feld, zurückziehen | Gummiband, Bahn-Punkte **mit Kurve**, Stärke in %. Das Drall-Rad ist jetzt gesperrt 🔒 | – |
| 5 | Halten | Ein goldener **Spann-Ring** schrumpft auf die Kugel zu, blitzt und beginnt von vorn | – |
| 5b | *(doch nicht?)* Finger zurück zum Startpunkt | Linie wird grau, ↩ erscheint, das Wesen leuchtet. Loslassen = **zurückgelegt**, kein Wurf, der Zug bleibt | Zurücklegen |
| 6 | **Loslassen beim Blitz** | Die Schleuder knallt, Blitz-Schweif | **Blitzstart** |
| 7 | Zuschauen | Die Kugel rollt: Drall-Kurve, Bande, Trickfelder, Wind, Bumper | – |
| 8 | **Einmal links oder rechts halten, dann loslassen** | Die Kugel zieht zu dieser Seite, Funken laden. Beim Loslassen gibt es Schub. | **Wirbel-Kick** |
| 9 | – | Wird es knapp: **Zeitlupe** | – |
| 10 | **Tippen, wenn der Ring die Kugel berührt** | Die Kugel blüht auf, ein Stern erscheint über dem Wesen | **Super-Plopp** |
| 11 | – | Fähigkeiten und Platten wirken, vielleicht folgt ein Kräftemessen | – |
| 12 | – | Wirbel-Sterne und Kombo werden gezählt, dann ist der Nächste dran | – |

**Warum ein Drall-Rad (statt Drall beim Antippen):** Der Drall „beim Antippen“ hing an einem schwingenden Zeiger und fühlte sich
automatisch und zufällig an. Jetzt stellt man ihn **vorher bewusst** ein: 5 Stufen, große Tasten (≥ 56 px), Pfeile oder direkt antippen.
Das Wesen dreht sich passend, in „Leicht“ biegt sich die Zielkurve beim Ziehen. Die Geste bleibt einfach: *Finger runter = greifen,
Finger hoch = Start (Blitzstart)*. Können steckt weiter in Blitzstart und Super-Plopp. Die Eule wählt auch eine Stufe und zeigt sie ~0,7 s vor ihrem Wurf.

**Zurücklegen:** Um den Startpunkt des Fingers liegt eine Ablage-Zone (`THROW.putBack`). War der Finger draußen und kommt zurück,
wird die Linie grau, ↩ erscheint, das Wesen leuchtet; in „Leicht“ zeigt ein zarter Kreis die Zone. Loslassen dort: kein Wurf,
der Zug bleibt, der Spann-Ring beginnt beim nächsten Greifen neu, weiches „Plopp-zurück“. (Vorher wurde ein zu kurzer Zug stumm verworfen.)

### 2.3 Nach dem Rollen (Reihenfolge fürs Modell)
1. Alles liegt still. Notbremse wie heute.
2. **Rettungs-Fähigkeiten** der geworfenen Kugel: Schwapp (Blubbo) oder Platztausch (Mondpfote).
3. Wer neben den Platten liegt, kommt zurück in die Hand (`miss` / `pushedOut`).
4. Liegt die geworfene Kugel auf einer Platte, kommt der **Plopp-Ring**, dann der Plopp.
5. **Plopp-Effekte:** Heil, Frost, Böe, Mega-Welle. Schubst eine Welle, rollen die Kugeln kurz nach (Phase `roll`), dann weiter mit Schritt 3, ohne Plopp.
6. **Kräftemessen** wie heute. Neu: Pro Seite kämpft das Wesen mit dem höchsten *Gesamtwert* (inklusive Boni).
7. Wirbel-Sterne und Kombo zählen. Im Wirbelwerk dreht danach die Drehscheibe. Dann der nächste Zug.

### 2.4 Gegen das Im-Kreis-Schubsen: Erobern, Wurf-Zähler, ein Wesen zurück (Dez. 2026)

**Problem (gemessen, 150 Partien Eule gegen Eule):** leicht Median 18 Würfe (p90 35, max 58), schlau 11 (p90 18, max 29).
Platten gab es nur per Kampf; allein auf einer Platte passierte nichts, rausgeschubst war straflos, leere Hand rief **alle** Wesen zurück –
„ich schubs dich, du schubst mich“.

- **Halten / Erobern** (`model/conquest.ts`): Steht am Ende deines Zugs (nach Plopp und Kämpfen) **nur** deine Seite auf einer freien Platte,
  hältst du sie: Fahne in deiner Farbe über dem Wesen, tickender Ring, beim ersten Mal „🚩 Halt durch!“. Der Gegner hat **einen** Zug.
  Steht danach immer noch nur deine Seite darauf, heißt es zu Beginn deines nächsten Zugs **„EROBERT!“**: Platte gehört dir, zählt für die 3,
  deine Wesen darauf kommen zurück in die Hand, **kein Herz weg**, Fanfare, die Fahne rammt sich in die Platte.
  Wird der Halter rausgeschubst, beginnt das Halten neu. Kommt ein Gegner dazu: Kampf wie bisher (bleibt stärker: Platte **und** −1 ♥ beim Verlierer).
- **Wurf-Zähler:** je Seite `SCORING.throwsPerSide` = 9 Würfe (Zurücklegen zählt nicht), als kleine Kugeln im Kopf, „Noch 3!“ und „Letzter Wurf!“.
  Hat eine Seite keine Würfe mehr, wird ihr Zug übersprungen (ihr Halten gilt dann als überstanden).
- **Schlussgong:** beide leer → erst überstandenes Halten auflösen, dann gewinnt, wer mehr Platten hat. Gleichstand → mehr eigene Wesen auf Platten
  → mehr Herzen → wer die letzte Platte geholt hat → wer nicht angefangen hat. Der Siegerbildschirm nennt den Grund („🔔 Schlussgong! 2:1 Platten“).
- **Ein Wesen zurück:** Hand leer → nur **eins** kommt zurück: bevorzugt eins, das sich eine Platte mit einem Team-Kollegen teilt, sonst das zuerst gelandete.
- **Übungswiese:** Erobern und Wurf-Zähler sind aus (`Rules`), nur Lektion 10 „Erobern“ schaltet Erobern an – die Übungs-Eule wirft dort sichtbar daneben.

**Nachher (150 gesäte Partien je Stufe):**

| | Würfe Median / p90 / max | raus | zurück | Kämpfe | erobert | Ende: 3 Platten / Gong |
|---|---|---|---|---|---|---|
| leicht vorher | 18 / 35 / 58 | 5,3 | 0,8 | 3,8 | – | 150 / – |
| leicht nachher | **9 / 14 / 18** | 2,3 | 0 | 1,7 | 2,5 | **145 / 5** |
| schlau vorher | 11 / 18 / 29 | 3,2 | 0 | 3,6 | – | 150 / – |
| schlau nachher | **12 / 18 / 18** | 4,0 | 0 | 3,0 | 0,5 | **123 / 27** |

Zwei schlaue Eulen verteidigen sich fast perfekt (Halter rausschubsen), darum erobern sie selten und spielen öfter bis zum Gong –
deshalb hält die schlaue Eule wenig vom eigenen Halten (`OWL.schlau.hold` 20), verteidigt aber voll (`defend` 110).
Mit `hold` 70 endeten 60 % der schlauen Partien am Gong (Median 18).

## 3. Sechs Elemente

**Entscheidung:** **Pflanze wird Erde.** Blattzahn und Moosel bleiben grün, denn Moos und Blätter wachsen auf der Erde. Ihre Bilder passen also weiter.
Die bekannte Regel 🔥 › 🌱 › 💧 › 🔥 bleibt gleich. Die Kinder müssen nichts umlernen.

```
        NATUR-KREIS                          HIMMELS-KREIS
          🔥 Feuer                              🌟 Licht
         ↙        ↖                            ↙        ↖
   🌱 Erde ───────→ 💧 Wasser        🌙 Schatten ───────→ 💨 Wind

   Der Pfeil zeigt auf den, den du schlägst.  Zwischen den Kreisen: kein Vorteil.
```

| Element | id | Farbe | hell | eigenes Symbol | Ersatz-Emoji | schlägt | Merksatz (wird vorgelesen) |
|---|---|---|---|---|---|---|---|
| Feuer | `fire` | `#ff6a3d` | `#ffd36b` | Flamme mit eingerollter Spitze | 🔥 | Erde | „Feuer trocknet die Erde aus.“ |
| Erde | `earth` | `#5fbf4a` | `#d4f27a` | Keimling (2 Blätter) auf rundem Kiesel | 🌱 | Wasser | „Erde saugt Wasser auf.“ |
| Wasser | `water` | `#3fb2ff` | `#a8ecff` | Tropfen mit Welle innen | 💧 | Feuer | „Wasser löscht Feuer.“ |
| Licht | `light` | `#ffd23f` | `#fff6c4` | Funkelstern (4 lange, 4 kurze Strahlen) | 🌟 | Schatten | „Licht vertreibt Schatten.“ |
| Schatten | `shadow` | `#7b54f0` | `#d9c4ff` | Mondsichel mit kleinem Stern | 🌙 | Wind | „Nachts schläft der Wind ein.“ |
| Wind | `wind` | `#38d6d0` | `#d9fffb` | drei Schwung-Linien mit Wölkchen | 💨 | Licht | „Wind schiebt Wolken vor die Sonne.“ |

**Look-Regeln**
- Schatten-Kugeln und -Platten haben einen dunklen Kern (`#2b2250`) und einen hellen Leuchtrand. So heben sie sich von der lila Arena ab.
- Teamfarben zeigen Besitz nur als **Ring oder Fähnchen**, nie als Füllung. Sonst verwechselt man Wasser-Blau mit Team-Blau und Licht-Gelb mit Team-Gold.
- Das Wind-Symbol hat **keine Spirale**. 🌀 bleibt Drall und Logo.

**Abgrenzung zur Gefühls-Referenz Bakugan:** eigene Namen, Symbole und Farben · Beziehungen als zwei Dreiecke (eigenes System) · keine Karten, keine Tore-Mechanik · die Kugel öffnet sich wie eine Blüte, ohne Klappschalen.

## 4. Wesen

### 4.1 Die zwölf
| # | Wesen | El. | Aussehen | 💪 | ⚡ | 🌀 | Fähigkeit | Wirkung (Zahlen) | Gut für |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Flammo** | 🔥 | frecher kleiner Feuer-Drache mit Flammen-Locke *(Bild da)* | 340 | 6 | 4 | 🔥⬆ **Mutflamme** · Kampf | +60, wenn Flammo zu einem Gegner auf die Platte ploppt (als Zweiter) | Angreifen |
| 2 | **Glutkralle** | 🔥 | stämmiger Glut-Brocken, Glutrisse, Flammenhörnchen | 330 | 5 | 6 | 💥 **Glutrempler** · Physik | rollt doppelt so schwer (Masse ×2) und schubst weit | Gegner runterrempeln |
| 3 | **Blubbo** | 💧 | runder Wasser-Flitzer mit Blasenkamm *(Bild da)* | 310 | 8 | 5 | 🌊 **Schwapp** · Rettung | bleibt es ≤ 45 cm neben einer Platte liegen, schwappt es drauf | sichere Würfe (Emil!) |
| 4 | **Wellix** | 💧 | schlank, Wellenkamm, Wasserband-Schwanz | 290 | 9 | 7 | ↯ **Flummi** · Physik | prallt an der Bande fast ohne Tempoverlust ab (1,95 statt 1,65) | Bandenschüsse |
| 5 | **Blattzahn** | 🌱 | grüner Blatt-Drache mit Blätterkamm *(Bild da)* | 300 | 4 | 9 | ↪ **Superkurve** · Physik | Drall hält länger (Rest nach 1 s: 80 % statt 55 %) | Kurven um Gegner |
| 6 | **Moosel** | 🌱 | schwerer Moos-Brocken mit Pilzen, verschlafen-lieb | 350 | 3 | 5 | 🌳 **Wurzelfest** · Stand | steht auf einer Platte bombenfest: kein Schubsen, keine Welle, kein Tausch | Platte halten |
| 7 | **Pustel** | 💨 | rundes Wolken-Häschen mit Segelohren, Pustebacken | 280 | 8 | 8 | ⤴ **Hopser** · Physik | hüpft über die erste Kugel, die es berührt (0,25 s Luft) | an Blockern vorbei |
| 8 | **Federsaus** | 💨 | schlanker Vogel-Fuchs, Feder-Schweif wie ein Windrad | 300 | 7 | 7 | 🌬 **Böe** · Plopp | beim Plopp werden Gegner im Umkreis 80 cm weggepustet (bis 260 cm/s) | Nachbarn wegpusten |
| 9 | **Glimmi** | 🌟 | Glühwürmchen-Wesen mit Laternen-Bauch | 300 | 9 | 6 | 🔦 **Zielstrahl** · Hilfe | Bahn-Punkte bis zum Ende, auch nach Zusammenstößen | Lernen, genau zielen |
| 10 | **Strahlhorn** | 🌟 | stolzes Fohlen mit leuchtendem Kristall-Geweih | 360 | 4 | 4 | 👑 **Leuchtkrone** · Team | steht es auf einer Platte, bekommen alle anderen eigenen Wesen auf dem Feld +30 | Team stärken |
| 11 | **Huschel** | 🌙 | flauschige Fledermaus-Maus, große Ohren, kichert | 300 | 8 | 6 | ❗ **Buh!** · Kampf | wer gegen Huschel kämpft, erschrickt (kichernd): −50 | Kämpfe drehen |
| 12 | **Mondpfote** | 🌙 | große verschlafene Nacht-Katze mit Mondsichel-Schwanz | 360 | 3 | 4 | 🔄 **Platztausch** · Rettung | daneben gelandet? Sie tauscht mit dem nächsten Gegner auf einer Platte (≤ 90 cm), der Gegner muss zurück in die Hand | Platz stibitzen |

Die Namen der 6 neuen Wesen sind Vorschläge. Die ersten 6 behalten Namen, Bild und Werte. Nur Blubbo verliert 10 Kraft (Schwapp ist stark).

### 4.2 Fähigkeits-Regeln
- **Alle Fähigkeiten wirken von selbst.** Es gibt keinen Extra-Knopf, das macht sie fair für 5-Jährige und für das Online-Duell.
- Sichtbar: Das Symbol steht auf der Wesen-Karte. Löst die Fähigkeit aus, ploppt das Symbol groß über dem Wesen auf, mit eigenem Ton und Vorlese-Wort.
- **Immun:** Moosel (Wurzelfest) und eingefrorene Wesen (Frost-Platte) trotzen Böe, Mega-Welle und Platztausch.
- Kampf-Fähigkeiten stehen als eigene Bonus-Zeile im Kräftemessen, z. B. „+60 Mutflamme“ oder „−50 Buh!“.
- Neu für alle: **Müde macht schwächer.** Jedes fehlende Herz kostet −30 Kraft. Die Heil-Platte macht wieder munter.

### 4.3 Team-Wahl (vor jeder Partie)
- **Bildschirm:** 12 große Karten in 6 Element-Spalten, darunter 3 leere Plätze. Tippen = ins Team, nochmal tippen = raus.
  Karte: Bild, Element-Symbol, 3 Werte als Balken, Fähigkeits-Symbol und 🔊.
- **Platz 1 = Anführer (Krönchen):** Seine Element-Farbe bekommen *deine* Element-Platten in der Arena (§ 6). Ein einfacher, sichtbarer Taktik-Hebel.
- Knöpfe: **Zufall 🎲** und **Wie letztes Mal**.
- **Jedes Wesen gibt es nur einmal pro Partie.** Du wählst zuerst, die Eule aus den übrigen 9. Online (gebaut Dez. 2026): Draft im Wechsel (A1, B1, B2, A2, A3, B3), A per Zufall, B wirft zuerst; Antippen zeigt, „nehmen“ wählt fest.
- Die Eule wählt leicht zufällig. Die schlaue Eule kontert sichtbar (§ 8).
- Das Team behält seine Reihenfolge, Platz 1–3 sind die Karten-Slots in der Partie.

## 5. Platten

**Drei Familien:** *farbig* = Element-Platte · *perlweiß mit lila Rand* = Spezial-Kraftplatte · *rund und flach* = Trickfeld. Symbole sind groß, ohne Text.

| Platte | Familie | Wirkung | Zahlen | Symbol-Idee |
|---|---|---|---|---|
| **Element** | Kraftplatte, gewinnbar | Bonus für Wesen des gleichen Elements | +100 | Element-Symbol, Platte in Element-Farbe |
| **Schild** | Kraftplatte | wer zuerst da war, bekommt Bonus (wie heute) | +80 | goldenes Wappen-Schild |
| **Heil** | Kraftplatte | beim Plopp +1 ♥ (höchstens 3) | +1 ♥ | rosa Herz mit Plus, pulsiert |
| **Magnet** | Kraftplatte | zieht *rollende* Kugeln im Umkreis zur Mitte | 100 cm, bis 260 cm/s² (innen stark) | Hufeisen-Magnet mit Funkenbogen |
| **Frost** | Kraftplatte | bremst scharf. Wer darauf steht, ist eingefroren: nicht schubsbar, nicht tauschbar | Reibung 1000 statt 620 | Schneeflocke, Eiskristall-Rand |
| **Turbo-Pfeil** | Trickfeld, bleibt | Schub in Pfeilrichtung, einmal je Überfahrt | +220 cm/s | drei Chevron-Pfeile, leuchten nacheinander |
| **Trampolin** | Trickfeld | ab 150 cm/s springt die Kugel und fliegt über Kugeln und Platten. Langsamer rollt sie einfach drüber | 0,35 s Luft, landet mit 90 % Tempo | Feder-Kissen mit Bogen-Pfeil |
| **Wirbeltor** (Paar) | Trickfeld | rein in Tor A, raus aus Tor B mit gleichem Tempo und gleicher Richtung (und umgekehrt) | Tor-Radius 30, Ausgang 40 cm vor dem Tor | zwei Sternen-Ringe in Türkis-Lila |
| *Bumper* | Arena-Teil | prallt mit Extra-Schwung zurück | Abprall 2,15 (Bande: 1,65) | Kristall (Kristallsee), Wirbelnabe (Wirbelwerk) |

Kraftplatten: 124 × 88 wie heute, 5 pro Arena, 3 gewinnen. Trickfelder: Ø 70, nicht gewinnbar.
Trickfelder und Magnet wirken nur auf **geschlossene, rollende** Kugeln, nicht auf stehende Wesen.

## 6. Arenen

**Fairness-Regel:** Jede Anordnung ist **punktsymmetrisch** um die Mitte (300, 440): Platte (x, y) ↔ (600 − x, 880 − y).
`el1` (Element deines Anführers) ↔ `el2` (Element des gegnerischen Anführers), Spezialplatten bleiben gleich.
So sieht jede Seite von ihrem Platz aus dasselbe Feld: **Die eigene Element-Platte liegt vorn links.**
Die Koordinaten sind per Skript geprüft: keine Überlappung, Abstand zur Bande und zu den Startplätzen stimmt.

**Reihum:** Mondwiese → Kristallsee → Sternsand-Bucht → Wirbelwerk → (2. Runde: gespiegelt, x → 600 − x).
Die Mondwiese hat eine eigene Variante B (Raute).

| Arena | Stimmung | Boden | Besonderheiten | Lernt man |
|---|---|---|---|---|
| 🌙 **Mondwiese** | Wiese mit Leuchtpilzen, Vollmond | normal (240) | 2 Turbo-Pfeile | Grundspiel + Turbo |
| ❄️ **Kristallsee** | zugefrorener See, Polarlicht | **Eis (120)**, Platten = Schnee-Inseln (700) | Frost in der Mitte, 2 Kristall-Bumper | sanft werfen, Banden-Billard |
| 🐚 **Sternsand-Bucht** | Glitzersand-Strand, Meeresleuchten | normal, **Sand-Ring** ab 220 cm von der Mitte (520) | **Wirbelwind-Ring** 120–220 cm (220 cm/s², gegen den Uhrzeigersinn), Magnet in der Mitte („Auge des Wirbels“), 2 Trampoline | Wind nutzen, springen |
| ⚙️ **Wirbelwerk** | schwebende Uhrwerk-Insel, Zahnräder | normal (240) | **Drehscheibe** (3 Platten, dreht nach jedem Zug +60°), Wirbelnabe-Bumper, **Wirbeltor-Paar** | vorausdenken |

| Arena / Variante | Kraftplatten (x, y, Art) | Trickfelder / Teile |
|---|---|---|
| Mondwiese A „Kreuz“ | (195,585) el1 · (405,295) el2 · (405,585) el2 · (195,295) el1 · (300,440) Schild | Turbo (85,440) ↑ · Turbo (515,440) ↓ |
| Mondwiese B „Raute“ | (300,570) Heil · (300,310) Heil · (160,440) el1 · (440,440) el2 · (300,440) Schild | Turbo (490,580) ↑ · Turbo (110,300) ↓ |
| Kristallsee | (300,440) Frost · (150,525) el1 · (450,355) el2 · (450,525) el2 · (150,355) el1 | Kristall-Bumper (150,440) r24 · (450,440) r24 |
| Sternsand-Bucht | (300,440) Magnet · (125,440) el1 · (475,440) el2 · (185,595) Heil · (415,285) Heil | Trampolin (300,568) · Trampolin (300,312) |
| Wirbelwerk | **Scheibe:** (300,330) Schild · (395,495) el2 · (205,495) el1 · fest: (165,600) Heil · (435,280) Heil | Nabe-Bumper (300,440) r26 · Wirbeltor A (80,335) ↔ B (520,545) |

**Drehscheibe:** Radius 110, Startwinkel −90° / 30° / 150°. Nach jedem Zug +60° (900 ms). Die Wesen darauf fahren mit, die Platten bleiben gerade (wie Gondeln).
Dadurch wechseln sich zwei Stellungen ab, und jede Seite sieht beim eigenen Wurf dieselbe Form.

Skizzen (1 Zeichen = 30 cm; `D` = dein Startplatz, `E` = Eule, `1`/`2` = el1/el2, `S` Schild, `H` Heil, `F` Frost, `M` Magnet, `^ v` Turbo, `J` Trampolin, `B` Bumper, `O` Wirbeltor, `:` Sand, `~` Wirbelwind, `-` Rand der Drehscheibe):
```
Mondwiese A                                 Kristallsee
              o o E E o o                                 o o E E o o
          o · · · E E · · · o                         o · · · E E · · · o
      o · · · · · E E · · · · · o                 o · · · · · E E · · · · · o
    o · · · · · · · · · · · · · · o             o · · · · · · · · · · · · · · o
    · · 1 1 1 1 1 · · 2 2 2 2 2 · ·             · · · · · · · · · · · · · · · ·
  o · · 1 1 1 1 1 · · 2 2 2 2 2 · · o         o · · · · · · · · · · · · · · · · o
  · · · 1 1 1 1 1 · · 2 2 2 2 2 · · ·         · · 1 1 1 1 · · · · · · 2 2 2 2 · ·
o · · · · · · · · · · · · · · · · · · o     o · · 1 1 1 1 · · · · · · 2 2 2 2 · · o
o · · · · · · · · · · · · · · · · · · o     o · · 1 1 1 1 · · · · · · 2 2 2 2 · · o
· · ^ ^ · · · · S S S S · · · · v v · ·     · · · · B B · · F F F F · · B B · · · ·
· · ^ ^ · · · · S S S S · · · · v v · ·     · · · · B B · · F F F F · · B B · · · ·
o · · · · · · · · · · · · · · · · · · o     o · · 1 1 1 1 · · · · · · 2 2 2 2 · · o
o · · · · · · · · · · · · · · · · · · o     o · · 1 1 1 1 · · · · · · 2 2 2 2 · · o
  · · · 1 1 1 1 1 · · 2 2 2 2 2 · · ·         · · 1 1 1 1 · · · · · · 2 2 2 2 · ·
  o · · 1 1 1 1 1 · · 2 2 2 2 2 · · o         o · · · · · · · · · · · · · · · · o
    · · 1 1 1 1 1 · · 2 2 2 2 2 · ·             · · · · · · · · · · · · · · · ·
    o · · · · · · · · · · · · · · o             o · · · · · · · · · · · · · · o
      o · · · · · D D · · · · · o                 o · · · · · D D · · · · · o
          o · · · D D · · · o                         o · · · D D · · · o
              o o D D o o                                 o o D D o o

Sternsand-Bucht                             Wirbelwerk (Scheibe in Startstellung)
              o o E E o o                                 o o E E o o
          o : : : E E : : : o                         o · · · E E · · · o
      o : : : : : E E : : : : : o                 o · · · · · E E · · · · · o
    o : : : : ~ ~ ~ ~ ~ H H H H : o             o · · · · · · · · · H H H H H o
    : : : ~ ~ ~ ~ ~ ~ ~ H H H H : :             · · · · · - · · · · H H H H H ·
  o : : ~ ~ ~ ~ ~ J J ~ H H H H : : o         o · · · · · · S S S S H H H H H · o
  : : : ~ ~ ~ ~ · J J · ~ ~ ~ ~ : : :         · O O · · · · S S S S · · · · · · ·
o : : ~ ~ ~ ~ · · · · · · ~ ~ ~ ~ : : o     o · · · - · · · S S S S · · · - · · · o
o : : ~ ~ ~ · · · · · · · · ~ ~ ~ : : o     o · · · · · · · · · · · · · · · · · · o
: : 1 1 1 1 · · M M M M · · 2 2 2 2 : :     · · · · · · · · · B B · · · · · · · · ·
: : 1 1 1 1 · · M M M M · · 2 2 2 2 : :     · · · · · 1 1 1 1 B B 2 2 2 2 · · · · ·
o : : ~ ~ ~ · · · · · · · · ~ ~ ~ : : o     o · · · · 1 1 1 1 · · 2 2 2 2 · · · · o
o : : ~ ~ ~ ~ · · · · · · ~ ~ ~ ~ : : o     o · · · - 1 1 1 1 · · 2 2 2 2 - · · · o
  : : : ~ ~ ~ ~ · J J · ~ ~ ~ ~ : : :         · · · · · · · · · · · · · · · O O ·
  o : : H H H H ~ J J ~ ~ ~ ~ ~ : : o         o · H H H H H · · · · · · · · · · o
    : : H H H H ~ ~ ~ ~ ~ ~ ~ : : :             · H H H H H · · · · - · · · · ·
    o : H H H H ~ ~ ~ ~ ~ : : : : o             o H H H H H · · · · · · · · · o
      o : : : : : D D : : : : : o                 o · · · · · D D · · · · · o
          o : : : D D : : : o                         o · · · D D · · · o
              o o D D o o                                 o o D D o o
```

## 7. Timing-Tricks

| Trick | Wann | Eingabe | Normal | Leicht | Wirkung |
|---|---|---|---|---|---|
| **Drall** | vor dem Greifen | Drall-Rad: 5 Stufen −1 / −0,5 / 0 / 0,5 / 1 | gleich | gleich, Zielkurve biegt sich sichtbar | Kurve wie heute (kein Timing, bewusste Wahl) |
| **Blitzstart** | Loslassen | Spann-Ring blitzt im Takt | Takt 1000 ms · perfekt ±60 · gut ±140 | Takt 1400 · ±130 · ±260 | **Wucht** (Masse beim Rollen) ×1,3 (gut) / ×1,6 (perfekt), Blitz-Schweif. Perfekt = 1 Wirbel-Stern |
| **Wirbel-Kick** | 1× pro Wurf im Rollen | links/rechts halten, dann loslassen | Stufen 350/700/1050 ms, max 1400 | 210/420/630, max 1000 | Halten: Kurve 380 cm/s² (leicht 300) zur Seite. Loslassen: Schub +60/+110/+160 cm/s. Ab Stufe 2 = 1 Wirbel-Stern |
| **Super-Plopp** | Kugel liegt auf Platte | tippen, wenn der Ring trifft | Ring 800 ms · ±70 · ±150 | Ring 1200 ms · ±150 · ±300 | **Plopp-Stern** +30 (gut) / +60 (perfekt) Kraft, solange das Wesen steht. Perfekt = 1 Wirbel-Stern |

**Feinheiten**
- **Blitzstart gibt Wucht statt Tempo.** Mehr Tempo würde die Bahn-Punkte lügen lassen. Wucht hilft immer, wenn man trifft.
- **Glück im Leicht-Modus:** Wer zufällig loslässt, schafft 37 % „gut oder besser“ (19 % perfekt). Im Normal-Modus sind es 28 % (12 %).
- **Wirbel-Kick:** nur die eigene, geschlossene Kugel ab 60 cm/s, nicht in der Luft. Seite = links/rechts auf dem eigenen Bildschirm (Welt-x, für die Seite oben gespiegelt).
  Die Kraft wirkt quer zur Laufrichtung, zu dieser Seite hin. Kurz tippen (unter Stufe 1) gibt nur Kurve. Bei der Höchstdauer wird automatisch losgelassen.
- **Super-Plopp:** Kommt kein Tipp, ploppt es nach dem Gut-Fenster normal. Niemand wartet ewig, nichts wird bestraft.
- **Bahn-Punkte:** Leicht = ganze Bahn mit Kurve + Zielkreis · Normal = die ersten 1,0 s mit Kurve, kein Zielkreis · Glimmi = immer bis zum Ende, auch nach Zusammenstößen.
  Trickfelder, Bumper und Wind rechnet die Vorschau mit, den Kick nicht.
- **Kombo** (pro Wurf): Blitzstart ≥ gut, Kick ≥ Stufe 1 und Plopp ≥ gut. 2 davon = „Doppel-Wirbel!“ (nur Show). Alle 3 = „Dreifach-Wirbel!“ (+1 Wirbel-Stern, La-Ola).
- **Wirbel-Sterne (max 3):** +1 für einen perfekten Blitzstart, Kick ab Stufe 2, perfekten Plopp, jeden rausgeschubsten oder weggetauschten Gegner, Dreifach-Wirbel und **jede verlorene Platte** (Aufhol-Hilfe).
- **Mega-Wirbel** bei 3 Sternen, Knopf vor dem Wurf: Kugel 28 statt 20, Masse 2,2 · beim Plopp eine Mega-Welle (110 cm, bis 300 cm/s) · +80 Kraft, solange das Wesen steht. Danach sind die Sterne wieder auf 0.

**Deterministisch:** Ein Wurf bleibt ein festes Datenpaket. Die Güte (0/1/2) misst das eigene Gerät nach *seinem* Modus. Der Kick zählt in Rechenschritten (120/s) seit dem Wurf. `MatchState` merkt sich die Modi beider Seiten.
```ts
interface Throw { slot: number; power: number; angle: number; spin: number   // spin = Wert der Drall-Stufe (SPIN_STEPS)
  start: 0 | 1 | 2; kick: { from: number; to: number; dir: -1 | 1 } | null; plopp: 0 | 1 | 2; mega: boolean }
```
Alte Würfe gelten weiter mit `start 0, kick null, plopp 0, mega false`.
**Online (gebaut Dez. 2026):** Der Wurf wird erst gesendet, wenn alles ruht (nach Plopp, Kämpfen, Erobern) – mit Endstand-Schnappschuss + Prüfsumme (`model/snapshot.ts`). Das andere Gerät spielt ihn als Wiederholung nach und übernimmt bei abweichender Prüfsumme den Endstand. Sitz 1 sieht die Arena um 180° gedreht (punktsymmetrisch), gesendet wird in der Sicht von Sitz 0.

## 8. Die Eule

| | leicht | schlau |
|---|---|---|
| Team | zufällig, 3 verschiedene Elemente | **kontert:** schlägt deinen Anführer und dein 2. Wesen, zeigt „Hmm… 🦉“ mit Pfeil |
| Blitzstart / Super-Plopp | Güte gewürfelt: 50 % normal · 35 % gut · 15 % perfekt | 10 · 40 · 50 % |
| Wirbel-Kick | 20 % der Würfe mit Zufalls-Kick (ungeprüft) | rechnet: beste 5 Würfe × 6 Kick-Varianten (Zeitpunkt, Länge, Seite) |
| Fähigkeiten | wirken in der Simulation von selbst, ohne Absicht | bewertet Platztausch, Böe neben Gegnern, Wurzelfest auf umkämpfter Platte, Leuchtkrone zuerst legen |
| Platten / Arena | alles in der Simulation, grob gerechnet (1/60 s), trifft Trickfelder oft „aus Versehen“ | genau gerechnet, Heil für müde Wesen, Mitte (Magnet/Frost) früh |
| Mega | setzt die Sterne sofort ein | hebt auf, bis der Mega-Wurf ≥ 40 Punkte besser ist oder Matchball ist |

- **Sichtbar:** Spann-Ring, Kick-Funken und Plopp-Ring zeigt auch die Eule. Die Kinder lernen durchs Zuschauen.
- **Technik:** Eine reine Funktion `resolveThrow(klon, wurf)` rechnet Physik und Nach-dem-Rollen (§ 2.3) ohne Zeit und Ereignisse. Spiel und Eule nutzen dieselbe.
  Würfel (Güte) zuerst, dann planen. Seed-RNG, damit Tests stabil sind.
- **Bewertung** (`judge`, Erweiterung): Kampf gewonnen (alle Boni) +120 · verloren −40 · freie Platte +45 · eigenes Element +20 · Gegner raus oder getauscht +35 · eigenes Wesen raus −35 · Heil mit müdem Wesen +25 · Mitte +15.
  **Erobern (§ 2.4):** eigenes Halten +`hold` (leicht 35, schlau 20) · Gegner erobert gleich −`defend` (leicht 55, schlau 110) → Halter rausschubsen oder danebenstellen ·
  selbst erobert +100 · Partie gewonnen/verloren (Schlussgong in der Rechnung) ±400. Die Rechnung läuft bis zum Beginn des Gegnerzugs, Würfe-übrig stecken damit drin.
- **Rechenzeit:** Stufe 1 grob, nur die besten 3 genau. Ziel ≤ 150 ms auf dem Tablet. Notfalls über mehrere Bilder verteilen, die Eule „denkt“ ohnehin 900 ms.

## 9. Balance & Konfig

**Budget-Regel:** Kraft/10 + Tempo + Drall = 43–45. Starke Fähigkeit → 43, Hilfs-Fähigkeit → 45.

| Wesen | 💪/⚡/🌀 | Budget | Fähigkeit (Stärke) | Wesen | 💪/⚡/🌀 | Budget | Fähigkeit (Stärke) |
|---|---|---|---|---|---|---|---|
| Flammo | 340/6/4 | 44 | mittel | Pustel | 280/8/8 | 44 | mittel |
| Glutkralle | 330/5/6 | 44 | mittel | Federsaus | 300/7/7 | 44 | stark, situativ |
| Blubbo | 310/8/5 | 44 | mittel+ | Glimmi | 300/9/6 | 45 | Hilfe |
| Wellix | 290/9/7 | 45 | situativ | Strahlhorn | 360/4/4 | 44 | mittel |
| Blattzahn | 300/4/9 | 43 | mittel | Huschel | 300/8/6 | 44 | mittel |
| Moosel | 350/3/5 | 43 | stark | Mondpfote | 360/3/4 | 43 | stark |

**Kampf-Beispiele:**
- Flammo greift Moosel auf der Feuer-Platte an: 340 + 100 Platte + 80 Element + 60 Mutflamme = **580** gegen Moosel **350**.
- Pustel (perfekter Plopp) auf der Wind-Platte gegen eine müde Glutkralle (2 Herzen weg): 280 + 100 + 60 = **440** gegen 330 − 60 = **270**.
- Huschel gegen Strahlhorn auf dem Schild (Strahlhorn zuerst da): 360 + 80 Licht + 80 Schild − 50 Buh = **470** gegen Huschel **300**.

**Faustregel:** Element + Platte (180) entscheiden meistens. Können (Plopp-Stern 60, Mega 80) entscheidet knappe Kämpfe.
**Balance-Test:** Ein Node-Test lässt die Eule 200 Partien gegen die Eule spielen. Ziel: Jedes Wesen gewinnt 40–60 %.
*Umgesetzt in E3 (09.12.2026):* `model/balance.test.ts`, leichte Eule, 400 Partien, Grenze 35–65 % (Rechnung chaotisch, ±5 Punkte Rauschen).
Dafür nachgestellt: Mutflamme +20 (statt 60), Leuchtkrone +20 (statt 30), Buh −40 (statt 50), Platztausch ≤ 75 cm (statt 90),
Böe 90 cm / 320 cm/s, Glutrempler Masse ×2,6, Superkurve 88 %; Werte (Budget 43–45 bleibt) Glimmi 310/9/5, Strahlhorn 330/5/5, Federsaus 320/6/7, Mondpfote 345/4/5.
Ergebnis (2 × 1500 Partien): 39–64 %. Rohe Kraft wiegt in der Eulen-Rechnung schwerer als Tempo/Drall – Blattzahn, Wellix, Federsaus liegen unten.

Konfig, fertig zum Übertragen (ersetzt bzw. ergänzt die heutigen Dateien):
```ts
// config/elements.ts
export type Element = 'fire' | 'water' | 'earth' | 'wind' | 'light' | 'shadow'
export type SpecialPlate = 'shield' | 'heal' | 'magnet' | 'frost'
export type PlateKind = Element | SpecialPlate
export const ELEMENTS: Record<Element, ElementStyle> = {
  fire: { name: 'Feuer', icon: '🔥', color: '#ff6a3d', light: '#ffd36b' },   earth: { name: 'Erde', icon: '🌱', color: '#5fbf4a', light: '#d4f27a' },
  water: { name: 'Wasser', icon: '💧', color: '#3fb2ff', light: '#a8ecff' }, light: { name: 'Licht', icon: '🌟', color: '#ffd23f', light: '#fff6c4' },
  shadow: { name: 'Schatten', icon: '🌙', color: '#7b54f0', light: '#d9c4ff' }, wind: { name: 'Wind', icon: '💨', color: '#38d6d0', light: '#d9fffb' },
}
export const SPECIALS: Record<SpecialPlate, ElementStyle> = {   // perlweiß, Symbol farbig
  shield: { name: 'Schild', icon: '🛡️', color: '#f4efff', light: '#ffd76a' }, heal: { name: 'Heilen', icon: '💗', color: '#f4efff', light: '#ff8fb8' },
  magnet: { name: 'Magnet', icon: '🧲', color: '#f4efff', light: '#ff6a6a' }, frost: { name: 'Frost', icon: '❄️', color: '#eaf8ff', light: '#8fdcff' },
}
export const BEATS: Record<Element, Element> = { fire: 'earth', earth: 'water', water: 'fire', light: 'shadow', shadow: 'wind', wind: 'light' }

// config/creatures.ts  (+ Feld ability)
export const CREATURES: Creature[] = [
  { id: 'flammo', name: 'Flammo', element: 'fire', kraft: 340, tempo: 6, drall: 4, ability: 'mutflamme' },
  { id: 'glutkralle', name: 'Glutkralle', element: 'fire', kraft: 330, tempo: 5, drall: 6, ability: 'glutrempler' },
  { id: 'blubbo', name: 'Blubbo', element: 'water', kraft: 310, tempo: 8, drall: 5, ability: 'schwapp' },
  { id: 'wellix', name: 'Wellix', element: 'water', kraft: 290, tempo: 9, drall: 7, ability: 'flummi' },
  { id: 'blattzahn', name: 'Blattzahn', element: 'earth', kraft: 300, tempo: 4, drall: 9, ability: 'superkurve' },
  { id: 'moosel', name: 'Moosel', element: 'earth', kraft: 350, tempo: 3, drall: 5, ability: 'wurzelfest' },
  { id: 'pustel', name: 'Pustel', element: 'wind', kraft: 280, tempo: 8, drall: 8, ability: 'hopser' },
  { id: 'federsaus', name: 'Federsaus', element: 'wind', kraft: 300, tempo: 7, drall: 7, ability: 'boee' },
  { id: 'glimmi', name: 'Glimmi', element: 'light', kraft: 300, tempo: 9, drall: 6, ability: 'zielstrahl' },
  { id: 'strahlhorn', name: 'Strahlhorn', element: 'light', kraft: 360, tempo: 4, drall: 4, ability: 'leuchtkrone' },
  { id: 'huschel', name: 'Huschel', element: 'shadow', kraft: 300, tempo: 8, drall: 6, ability: 'buh' },
  { id: 'mondpfote', name: 'Mondpfote', element: 'shadow', kraft: 360, tempo: 3, drall: 4, ability: 'platztausch' },
]
export const DEFAULT_TEAMS = [['flammo', 'blattzahn', 'blubbo'], ['glutkralle', 'moosel', 'wellix']] as const  // „Zufall“/erstes Mal

// config/abilities.ts (neu)
export const ABILITY = {
  mutflamme: { bonus: 60 }, glutrempler: { mass: 2 }, schwapp: { reach: 45 }, flummi: { wallBounce: 1.95 },
  superkurve: { spinDecay: 0.8 }, wurzelfest: { immovable: true }, hopser: { air: 0.25 }, boee: { radius: 80, impulse: 260 },
  zielstrahl: { previewSeconds: 6 }, leuchtkrone: { bonus: 30 }, buh: { malus: 50 }, platztausch: { reach: 90 },
}

// config/tricks.ts (neu)
export type TrickLevel = 'leicht' | 'normal'
export const SPIN_STEPS = [-1, -0.5, 0, 0.5, 1] as const   // Drall-Rad, Start = gerade (Index 2), pro Spieler gemerkt
export const TRICKS = {
  start: { cycle: { leicht: 1400, normal: 1000 }, perfect: { leicht: 130, normal: 60 }, good: { leicht: 260, normal: 140 }, mass: [1, 1.3, 1.6] },
  kick: { stages: { leicht: [210, 420, 630], normal: [350, 700, 1050] }, maxHold: { leicht: 1000, normal: 1400 },
          curve: { leicht: 300, normal: 380 }, boost: [0, 60, 110, 160], minSpeed: 60 },
  plopp: { ring: { leicht: 1200, normal: 800 }, perfect: { leicht: 150, normal: 70 }, good: { leicht: 300, normal: 150 }, star: [0, 30, 60] },
  preview: { leicht: Infinity, normal: 1.0 },   // Sekunden Bahn-Punkte
}

// config/plates.ts (neu)
export const PLATE_FX = { magnet: { radius: 100, pull: 260 }, frost: { friction: 1000 }, heal: { hearts: 1 } }
export const PADS = { radius: 35, turbo: { boost: 220 }, jump: { minSpeed: 150, air: 0.35, keep: 0.9 }, portal: { radius: 30, exit: 40 } }
export const BUMPER = { bounce: 2.15 }
export const FLOOR = { normal: 240, ice: 120, sand: 520, plate: 620 }
export const WIND = { accel: 220 }            // tangential, gegen den Uhrzeigersinn
export const DISC = { radius: 110, stepDeg: 60 }

// config/arenas.ts (neu; arena.ts behält ARENA, LAUNCH, PLATE_SIZE)
type Pad = { kind: 'turbo'; x: number; y: number; dir: number } | { kind: 'jump'; x: number; y: number }
  | { kind: 'portal'; a: { x: number; y: number }; b: { x: number; y: number } }
type Slot = { x: number; y: number; kind: PlateKind | 'el1' | 'el2' }   // el1 = Anführer unten, el2 = oben
const s = (x: number, y: number, kind: Slot['kind']): Slot => ({ x, y, kind })
export const ARENAS = [
  { id: 'mondwiese', name: 'Mondwiese', icon: '🌙', floor: FLOOR.normal, layouts: [
    { plates: [s(195, 585, 'el1'), s(405, 295, 'el2'), s(405, 585, 'el2'), s(195, 295, 'el1'), s(300, 440, 'shield')],
      pads: [{ kind: 'turbo', x: 85, y: 440, dir: -90 }, { kind: 'turbo', x: 515, y: 440, dir: 90 }] },
    { plates: [s(300, 570, 'heal'), s(300, 310, 'heal'), s(160, 440, 'el1'), s(440, 440, 'el2'), s(300, 440, 'shield')],
      pads: [{ kind: 'turbo', x: 490, y: 580, dir: -90 }, { kind: 'turbo', x: 110, y: 300, dir: 90 }] }] },
  { id: 'kristallsee', name: 'Kristallsee', icon: '❄️', floor: FLOOR.ice, plateFriction: 700,
    bumpers: [{ x: 150, y: 440, r: 24 }, { x: 450, y: 440, r: 24 }], layouts: [
    { plates: [s(300, 440, 'frost'), s(150, 525, 'el1'), s(450, 355, 'el2'), s(450, 525, 'el2'), s(150, 355, 'el1')] }] },
  { id: 'sternsand', name: 'Sternsand-Bucht', icon: '🐚', floor: FLOOR.normal, sandFrom: 220, wind: { from: 120, to: 220 }, layouts: [
    { plates: [s(300, 440, 'magnet'), s(125, 440, 'el1'), s(475, 440, 'el2'), s(185, 595, 'heal'), s(415, 285, 'heal')],
      pads: [{ kind: 'jump', x: 300, y: 568 }, { kind: 'jump', x: 300, y: 312 }] }] },
  { id: 'wirbelwerk', name: 'Wirbelwerk', icon: '⚙️', floor: FLOOR.normal, bumpers: [{ x: 300, y: 440, r: 26 }],
    disc: { plates: [0, 1, 2] }, layouts: [
    { plates: [s(300, 330, 'shield'), s(395, 495, 'el2'), s(205, 495, 'el1'), s(165, 600, 'heal'), s(435, 280, 'heal')],
      pads: [{ kind: 'portal', a: { x: 80, y: 335 }, b: { x: 520, y: 545 } }] }] },
]   // Spiegel-Variante: x → 600 − x, Turbo-dir → 180 − dir. Reihenfolge = Rad; Runde 1 immer mondwiese/A.

// config/balance.ts (Ergänzungen; PHYSICS, THROW, BALL bleiben)
export const SCORING = { plateBonus: 100, shieldBonus: 80, elementBonus: 80, platesToWin: 3, hearts: 3, tiredPerHeart: 30 }
export const METER = { max: 3, startPerfect: 1, kickStage2: 1, ploppPerfect: 1, pushOut: 1, plateLost: 1, combo3: 1 }
export const MEGA = { closed: 28, open: 34, mass: 2.2, waveRadius: 110, waveImpulse: 300, bonus: 80 }
export const OWL = {
  leicht: { tries: 18, pickFromBest: 3, aimNoise: 0.09, powerNoise: 0.12, exact: false,
            start: [0.5, 0.35, 0.15], plopp: [0.5, 0.35, 0.15], kickChance: 0.2, kickRefine: 0, megaRightAway: true, counterPick: false },
  schlau: { tries: 40, pickFromBest: 1, aimNoise: 0.035, powerNoise: 0.04, exact: true,
            start: [0.1, 0.4, 0.5], plopp: [0.1, 0.4, 0.5], kickChance: 0, kickRefine: 5, megaRightAway: false, counterPick: true },
}
export const TIMING = { settle: 350, battleSteps: [800, 1200, 1300] as const, owlThink: 900, owlAim: 1000, message: 2200,
  discTurn: 900, arenaWheel: 2500, teamReveal: 1800, finaleIntro: 1500 }
export const SHOW = { slowmo: 0.35, slowmoMaxMs: 1200, slowmoBelowSpeed: 140, slowmoNearCm: 40 }
```

## 10. Rückmeldung je Mechanik

Bestehende Töne: `pop right wrong win levelUp place magic whoosh tick`.
Neue Töne (synthetisch in `core/sound.ts`): `blitz charge boost plopp2 cheer ooh boing swap wave hum crackle portal zoom bong rumble drum mega`.

| Mechanik | Symbol | Ton | Effekt |
|---|---|---|---|
| Drall-Stufe | gezeichnete Bögen (⟲⟲ ⟲ ● ⟳ ⟳⟳) | `surr` (rechts steigt, links fällt, stark = länger) | Wesen dreht sich, Bogen-Pfeile kreisen; Eule zeigt ihre Stufe als Plakette |
| Zurücklegen | ↩ | `popBack` | Linie grau, Wesen leuchtet, Funken am Startplatz |
| Spann-Ring / Blitzstart | ⚡ | `tick` beim Blitz · `blitz` | Ring blitzt gold. Gut: weißer Schweif, perfekt: goldener Blitz-Schweif + „BLITZ!“ |
| Wirbel-Kick | Funken-Kreis | `charge` (steigt) · `boost` | Funken blau → gold → pink, Schub-Ring, Kugel streckt sich kurz |
| Zeitlupe | – | Ton tiefer, `ooh` | Bild 0,35×, leichte Vignette, Kamera rückt nah |
| Super-Plopp | ⭐ | `plopp2` | Blüte öffnet sich größer, Stern steigt auf, „SUPER!“ |
| Fähigkeit | eigenes Symbol | je Wesen (`boing` Hopser, `swap` Tausch, `wave` Böe/Schwapp, `bong` Rempler) | Symbol ploppt über dem Wesen, Wort wird vorgelesen |
| Turbo-Pfeil | ⏩ | `zoom` | Chevrons leuchten, Speed-Linien |
| Trampolin | Feder | `boing` | Kugel springt im Bogen, Schatten bleibt am Boden |
| Wirbeltor | Sternenring | `portal` | Kugel schrumpft ins Tor, Funkelring, taucht drüben auf |
| Magnet | 🧲 | `hum` | Funkenbögen zur Kugel |
| Frost | ❄️ | `crackle` | Eiskristalle wachsen um das Wesen |
| Heil | 💗 | `magic` | Herz fliegt in die Herzleiste |
| Bumper / Bande | – | `bong` / `place` | Bumper pulsiert, Funken wie heute |
| Drehscheibe | ⚙️ | `rumble` | Scheibe dreht, Zahnräder am Rand laufen mit |
| Wirbel-Stern | ⭐ in der Leiste | `right` | Stern fliegt vom Ereignis in die Leiste |
| Kombo | „Doppel-/Dreifach-Wirbel!“ | `levelUp` + `cheer` | Schriftzug, La-Ola der Glimmlinge |
| Mega-Wirbel | 🌀 groß | `mega` | Riesenkugel, Druckring, Kamera-Wackler, Publikum steht |
| Kräftemessen | Bonus-Symbole | `pop` je Bonus · `win`/`right` | Licht-Tauziehen, Sieger hüpft, Verlierer gähnt („müde“), Herz flackert |
| Platte gewonnen | Teamfähnchen | `right` | Platte klappt in Teamfarbe weg, Glimmlinge jubeln |
| Rausgeschubst | Pfeil zur Hand | `whoosh` | Kugel rollt freundlich zurück zur Karte |
| Finale | 🏁 Spot | `drum` | Licht gedämpft, Spot, verbleibende Platten mit Goldrand |
| Sieg / Niederlage | Pokal / Daumen | `win` / weich | Feuerwerk in Element-Farben, Team tanzt / „Diesmal schaffst du es!“ |

Alle Effekte respektieren `prefers-reduced-motion`: keine Kamera-Wackler, Zeitlupe nur 0,6×.

## 11. Pitch-Material fürs Screendesign (6 Kernbilder)

Stil wie das Board „Mondwirbel Pop Deluxe“: lila Nacht-Arena, Goldrand, Nunito, dicke weiße Ränder.
Tablet quer 1180 × 820, Text deutsch und kurz, Bild-Bausteine ohne Schrift.

| # | Kernbild | Moment / Inhalt | Erklärt | Text im Bild |
|---|---|---|---|---|
| 1 | **Team-Wahl** | 12 Wesen in 6 Farbspalten. Unten 3 Plätze, Platz 1 mit Krönchen. Rechts klein die zwei Element-Kreise. Die Eule schaut mit „Hmm…“-Blase rüber | Elemente, Wesen, Anführer | „Wähle 3 Wesen“, „Anführer“, „Zufall“ |
| 2 | **Arena-Rad** | Vier Arena-Kacheln als Rad: Mondwiese (Turbo-Pfeile), Kristallsee (Eis, Schnee-Inseln, Kristall-Bumper), Sternsand-Bucht (Sand-Ring, Wirbelwind, Magnet, Trampoline), Wirbelwerk (Drehscheibe, Wirbeltore, Nabe). Zeiger auf Kristallsee | Abwechslung | Arena-Namen |
| 3 | **Blitzstart** | Nah an der Schleuder: Kugel im Gummiband, goldener Spann-Ring trifft die Kugel, Blitz. Drall-Rad mit gewählter Stufe, Wesen dreht sich, Bahn-Punkte mit Kurve | Drall-Rad, Loslassen beim Blitz | „BLITZ!“, „Drall“ |
| 4 | **Wirbel-Kick** | Kugel mitten im Rollen mit pinkem Funken-Schweif. Ein Finger hält links, die Bahn biegt sich um einen Gegner herum, daneben ein Turbo-Pfeil und eine Magnet-Platte | Trick im Rollen, Trickfelder | „Halten = Kurve“, „Loslassen = Schub!“ |
| 5 | **Super-Plopp → Kräftemessen** | Zweigeteilt. Links: Zeitlupe, die Blüte öffnet sich, der Ring trifft, Stern, Glimmlinge jubeln. Rechts: Licht-Tauziehen, Bonus-Symbole fliegen (+100 Platte, +80 Element, +60 Stern), Sieger hüpft, Verlierer gähnt | Plopp-Timing, Kampfregeln | „SUPER!“, Bonus-Zahlen |
| 6 | **Mega-Wirbel-Finale** | Matchball: Licht gedämpft, Spot. Eine Riesenkugel landet, die Druckwelle pustet Gegner von den Platten. Die Wirbel-Stern-Leiste ist voll, Feuerwerk, das Publikum steht | Wirbel-Sterne, Mega, Finale | „MEGA-WIRBEL!“, „Finale!“ |

Für den Prompt mitgeben: die 6 neuen Wesen (Aussehen aus § 4.1), Element-Farben und -Symbole (§ 3), Platten-Familien (§ 5), Regel „Teamfarbe nur als Ring oder Fähnchen“.

## 12. MVP, Bau-Reihenfolge, Risiken

**MVP = alles oben.** Online-Duell (Draft, Wiederholung) ist seit Dez. 2026 gebaut; bewusst später: Live-Ansicht, Sammeln/Wachsen, Abenteuer-Pfad.
Jede Etappe ist **einzeln spielbar**, hat Node-Tests in `model/` und einen Wow-Moment. Die Eule lernt das Neue in derselben Etappe. Deploy nur nach Go.

| Etappe | Inhalt | Wow | Neue Dateien (je < 200 Zeilen) |
|---|---|---|---|
| **E1 Wurf-Gefühl** | Drall (seit E2: Drall-Rad statt beim Antippen), Spann-Ring + Blitzstart, Plopp-Ring + Super-Plopp, Leicht/Normal, neue Bahn-Punkte. Fundament: `Throw`-Felder, Seed-RNG, `cloneMatch`, `resolveThrow` | Zeitlupe, Plopp-Stern | `config/tricks.ts`, `model/tricks.ts`, `model/resolve.ts`, `model/seed.ts` |
| **E2 Elemente & Team** | 6 Elemente, 12 Wesen (Platzhalter für neue Bilder), Team-Wahl-Bildschirm, Anführer-Platten (`el1/el2`), müde −30, Tipp-Pfeil für 6 Elemente. Dazu: Drall-Rad, Zurücklegen, Driver-Events fürs Tutorial | Teams enthüllt, Eule kontert, Element-Duell im Kampf | `components/team/*`, `model/teams.ts`, `play/teamDraft.ts`, `components/SpinWheel.tsx` |
| **E3 Fähigkeiten** | alle 12, Bonus-Zeilen, Immunität, Eule bewertet sie, Balance-Test Eule gegen Eule | Fähigkeits-Popups | `config/abilities.ts`, `model/abilities.ts`, `model/balance.test.ts` |
| **E4 Arenen & Platten** | `ArenaDef`, Böden/Sand/Wind, Bumper, Trickfelder, Heil/Magnet/Frost, Drehscheibe, Wirbeltore, Spiegelung, Arena-Rad. Erst Mondwiese B + Kristallsee + Sternsand, dann Wirbelwerk | Arena-Rad, Tore, Scheibe | `config/arenas.ts`, `config/plates.ts`, `model/surfaces.ts`, `model/pads.ts`, `model/disc.ts`, `scene/decor/*.ts` |
| **E5 Kick & Mega** | Wirbel-Kick (Live-Eingabe → Rechenschritte), Wirbel-Sterne, Kombos, Mega-Wirbel. Eule: Kick-Suche, Mega-Taktik | Mega-Wirbel | `model/meter.ts`, `components/MeterBar.tsx`, `components/MegaButton.tsx` |
| **E6 Show** | Glimmlinge (InstancedMesh), Licht-Tauziehen im Kräftemessen, Finale, Feuerwerk, neue Töne | Finale | `scene/crowd.ts`, `scene/fireworks.ts`, `components/BattleShow.tsx` |

`physics.ts` wird dabei aufgeteilt: Bewegung und Stöße bleiben, Böden/Wind/Magnet → `surfaces.ts`, Trickfelder/Bumper → `pads.ts`.
`ArenaDriver` hat `setSpin(step)` (Drall-Rad), `grab()`, `release()` (Wurf oder Zurücklegen), `ploppTap()`; dazu kommen `kickDown(dir)`, `kickUp()`, `useMega()`. Die Online-Umsetzung (`play/OnlineMatch.ts`, erbt vom `MatchController`, Gegnerzug = Wiederholung statt Eule) implementiert dasselbe.

| Risiko | Gegenmittel |
|---|---|
| Zu viel für Emil (5) | Erste Partie Mondwiese A. Neues stellt sich einzeln vor (max 2 pro Partie). Alle Tricks freiwillig, nie Strafe, breite Leicht-Fenster, Tipp-Pfeil. |
| Eule rechnet zu lange | 2-Stufen-Suche, nur Top 3 genau, Budget messen (≤ 150 ms), notfalls über Bilder verteilen |
| Gleitkomma weicht zwischen Browsern ab (Online) | Endstand + Prüfsumme mitsenden, das andere Gerät übernimmt den Endstand (umgesetzt, Node-Test `snapshot.test.ts`) |
| Kick ist eine Live-Eingabe (Online) | Wurf erst nach dem Plopp komplett senden, Gegner sieht eine Wiederholung |
| Balance (Platztausch, Wurzelfest, Frost-Mitte) | alles in `config/`, Balance-Test 200 Partien, Testrunden mit Thea/Emil |
| Bilder fehlen (6 Wesen, 4 Arenen, Icons) | ChatGPT-Paket Schritt 2–5, Platzhalter-Zeichner deckt Lücken |
| Tablet-Leistung (Publikum, Partikel) | InstancedMesh, ein Material, Partikel-Pool. `frameWatch` dimmt Effekte auf schwachen Geräten. |
| Partie wird zu lang | Plopp-Ring ersetzt die Settle-Pause, Kampf 3,3 s, Zeit messen. Notfalls Ringe kürzen. |

## 13. Entscheidungen (vom User bestätigt am 08.12.2026)

1. **Drall-Rad** (geändert am 08.12.2026, ersetzt „Drall beim Antippen“): 5 Stufen vor dem Greifen, pro Spieler gemerkt, beim Ziehen gesperrt.
   Das Loslassen gehört dem Blitzstart. Ein zu kurzer Zug ist **Zurücklegen** (sichtbar, Zug bleibt).
2. **Pflanze → Erde.** Blattzahn und Moosel werden Erde und bleiben grün.
3. **Müde macht schwächer:** −30 Kraft pro fehlendem Herz.
4. **Arena:** standardmäßig reihum mit dem Arena-Rad. In der Einrichtung lässt sich auch eine feste Arena wählen.
5. **Leicht/Normal:** wird in der Einrichtung gewählt und pro Konto gemerkt (über die BoardGame-`options`, *Wie letztes Mal*).

Pitch-Screendesign: Prompt für ChatGPT in `design/wirbelwesen/chatgpt-paket/PROMPT-PITCH.md` (lokal).
