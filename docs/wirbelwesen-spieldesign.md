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
6. **Züge im Wechsel**, bis jemand **3 Kampf-Platten** hat, dem Gegner die munteren Wesen ausgehen
   oder beide ihre **9 Würfe** verbraucht haben (**Schlussgong mit Boccia-Finale**, § 2.4).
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

### 2.4 Gegen das Im-Kreis-Schubsen: Wurf-Zähler, Boccia-Finale, ein Wesen zurück (Dez. 2026)

**Problem (gemessen, 150 Partien Eule gegen Eule):** leicht Median 18 Würfe (p90 35, max 58), schlau 11 (p90 18, max 29).
Platten gab es nur per Kampf; allein auf einer Platte passierte nichts, rausgeschubst war straflos, leere Hand rief **alle** Wesen zurück –
„ich schubs dich, du schubst mich“.

**Erste Antwort: Erobern** (allein einen Gegnerzug auf einer Platte überstehen → Platte, `model/conquest.ts`). **Im Spieltest zu krass:**
es belohnte Ausweichen statt Kämpfen – jeder warf auf seine eigene Platte, eroberte still, keiner kämpfte. Darum ersetzt (Dez. 2026) durch:

- **Kampf bringt die Platte sofort** (Platte + Verlierer −1 ♥). **3 Kampf-Platten = sofort Sieg.**
- **Wurf-Zähler:** je Seite `SCORING.throwsPerSide` = 9 Würfe (Zurücklegen zählt nicht), als kleine Kugeln im Kopf, „Noch 3!“ und „Letzter Wurf!“
  (beim eigenen letzten Wurf mit Ziel: „schubs ihn runter!“ / „stell dich auf eine Platte!“). Keine Würfe mehr → Zug übersprungen.
- **Boccia-Finale beim Schlussgong** (`model/finale.ts`): beide leer → jede noch freie Platte, auf der nur Wesen EINER Seite stehen, zählt für diese Seite.
  Ergebnis = Kampf-Platten + gezählte Platten; mehr gewinnt. Gleichstand → mehr Herzen gesamt → letzten Kampf gewonnen → wer NICHT angefangen hat.
  `score` bleibt die Zahl der Kampf-Platten (für „3 = Sieg“), der Grund trennt `battles` und `counted`.
- **Sichtbar während der Partie:** zählende Platten glühen dezent in Seitenfarbe (unter Bahn-Punkten, Orakel-Schildern, Plopp-Ring), im Kopf „📍 jetzt 2 : 1“.
  Kampf-Orakel auf leeren Platten ohne Bonus: „📍 zählt am Ende“.
- **Finale als Show:** „🔔 GONG!“ → Platten nacheinander auszählen (blitzt, Punkt fliegt zur Seite, Ton) → Siegerbildschirm „🔔 Boccia-Finale! 3 : 2“.
- **Ein Wesen zurück:** Hand leer → nur **eins** kommt zurück: bevorzugt eins, das sich eine Platte mit einem Team-Kollegen teilt, sonst das zuerst gelandete.
- **Übungswiese:** Wurf-Zähler aus (`Rules`), nur Lektion 10 „Boccia-Finale“ schaltet ihn an (du 1 Wurf, Eule 0, es steht 1 : 1).

**Gemessen (je 500 gesäte Partien, Eule gegen Eule mit Zufalls-Teams; Kind-Modell gegen Küken):**

| | Würfe Median / p90 | Kämpfe je Partie | Ende: 3 Kampf-Platten / Gong | Gong per Gleichstand | Startspieler gewinnt | Wesen-Siegquoten |
|---|---|---|---|---|---|---|
| leicht mit Erobern | 10 / 15 | 1,74 | 485 / 15 | 12 | 47 % | 47–53 % |
| leicht Boccia-Finale | 18 / 18 | **2,94** | 268 / 232 | 29 | 42 % | 40–58 % |
| schlau mit Erobern | 12 / 18 | 3,07 | 418 / 82 | 47 | 44 % | 42–56 % |
| schlau Boccia-Finale | 12 / 18 | **3,34** | 415 / 85 | 20 | 41 % | 43–58 % |
| Kind vs. Küken mit Erobern | 9 / 13 | 0,93 | 494 / 6 | 5 | 57 % | Kind 49 % |
| Kind vs. Küken Boccia-Finale | 18 / 18 | **2,13** | 105 / 395 | 59 | 46 % | Kind 50 % |

Es wird mehr gekämpft. Preis: leichte Partien laufen öfter bis zum Gong (alle 18 Würfe), und wer zuletzt wirft, hat einen kleinen Vorteil
(Startspieler 41–46 %) – gegen die Eule wechselt der Anfang ohnehin jede Runde. Eulen-Bewertung siehe § 8.

```ts
interface Throw { slot: number; power: number; angle: number; spin: number   // spin = Wert der Drall-Stufe (SPIN_STEPS)
  start: 0 | 1 | 2; kick: { from: number; to: number; dir: -1 | 1 } | null; plopp: 0 | 1 | 2; mega: boolean }
```
Alte Würfe gelten weiter mit `start 0, kick null, plopp 0, mega false`.
**Online (gebaut Dez. 2026):** Der Wurf wird erst gesendet, wenn alles ruht (nach Plopp und Kämpfen; das Auszählen des Finales spielt jedes Gerät selbst) – mit Endstand-Schnappschuss + Prüfsumme (`model/snapshot.ts`). Das andere Gerät spielt ihn als Wiederholung nach und übernimmt bei abweichender Prüfsumme den Endstand. Sitz 1 sieht die Arena um 180° gedreht (punktsymmetrisch), gesendet wird in der Sicht von Sitz 0.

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
  **Boccia-Finale (§ 2.4):** (meine − deine gerade zählenden Platten) × `finale` × Gewicht nach Spielstand (früh ¼, zum Gong hin voll:
  `finaleWeight` in `model/owl.ts`) → gegen Ende eigene Platten sichern, Gegner von Platten schubsen · Partie gewonnen/verloren (Schlussgong in der Rechnung) ±400.
  `OWL.*.finale`: Küken 40 · leicht 55 · schlau 40 (die schlaue rechnet den Gong ohnehin mit; mit 100 kämpfte sie weniger, 2,4 statt 3,3 Kämpfe).
  Küken dafür etwas genauer (9 Versuche, aus den besten 3, ±0,10 rad / ±12,5 %), damit das Kind-Modell weiter ~50 % gewinnt.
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
