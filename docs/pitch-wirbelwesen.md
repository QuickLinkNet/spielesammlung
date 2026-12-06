# 🌀 Wirbelwesen – Pitch für den MVP

> **Kugel werfen. Kugel springt auf. Wesen kämpft.**
> Ein Geschicklichkeits-Sammelspiel für Thea & Emil – eigene Welt, eigene Wesen, kein Copyright-Ärger.

## Die Idee in 10 Sekunden

Jedes Wirbelwesen schläft eingerollt in einer bunten Kugel. Du schleuderst die Kugel in die **Arena-Schüssel**,
gibst ihr **Drall** – sie rollt, kurvt, rempelt – und wo sie liegen bleibt, **ploppt sie auf** und das Wesen
erscheint. Wer seine Wesen am besten platziert und die Gegner aus dem Ring schubst, gewinnt.
Mit jedem Kampf werden deine Wesen stärker, du verdienst **Funken** und schaltest neue Wesen frei.

## So spielt sich ein Zug (5-Jährigen-tauglich)

1. **Wesen antippen** – 3 Kugeln im Team, jede zeigt Element + Werte als Bildchen.
2. **Zurückziehen wie eine Schleuder** – Richtung + Stärke in *einer* Geste. Eine gepunktete Linie zeigt den Weg.
3. **Drall-Wirbel** – ein Kreis dreht sich, Tippen im grünen Bereich = Extra-Drall (Kurve + Wucht).
   Emil-Modus: breiter grüner Bereich. Thea-Modus: schmaler, dafür mehr Bonus.
4. **Los!** – Kugel rollt mit echter Physik: Schüssel zieht zur Mitte, Kugeln stoßen sich, Drall biegt die Bahn.
5. **Plopp!** – liegt die Kugel still, springt sie auf → Wesen + Punkte je nach Ring (Mitte = Gold).

Eine Runde = jeder wirft seine 3 Kugeln abwechselnd. **Rausgeschubst = 0 Punkte**, Gold-Ring = 3, Silber = 2, Rand = 1.
Dazu **Elemente**: 🔥 schlägt 🌿, 🌿 schlägt 💧, 💧 schlägt 🔥 – berühren sich zwei Wesen, schubst das stärkere Element extra weit.
Eine Partie dauert **2–3 Minuten**.

## Die drei Werte jedes Wesens

| Wert | Bildchen | Was es macht |
|---|---|---|
| **Wucht** | 💪 | Wie weit es Gegner wegschubst |
| **Tempo** | ⚡ | Wie weit/kontrolliert es rollt |
| **Drall** | 🌀 | Wie stark es Kurven zieht |

Kinder wählen also: *Wuchtbrocken in die Mitte* oder *Drall-Flitzer um den Gegner herum*. Geschick **und** Taktik.

## Langzeit-Motivation (der eigentliche Kern)

- **Anfänger-Set:** 3 Wesen (je eins 🔥 🌿 💧) – sofort spielbar.
- **Wesen wachsen:** jeder Einsatz gibt Erfahrung → Stufe 1–5. Auf Stufe 5 **verwandelt** es sich (neues Aussehen, bessere Werte). Das ist der „Wow"-Moment.
- **Funken verdienen:** Siege, gute Würfe, Tagesaufgaben. Funken → **Überraschungs-Kugel** im Kugel-Laden.
  Fair für Kinder: **kein echtes Geld, keine Doppelten** – jede Kugel bringt garantiert ein neues Wesen, bis alle gesammelt sind.
- **Abenteuer-Pfad:** 10 Arenen mit Trainern (Eule Ulla, Fuchs Finn, …), je 1–3 Sterne. Arena 5 und 10 = Boss mit besonderer Arena (Eis = rutschig, Sand = bremst).
- **3 Tagesaufgaben:** „Schubs 2 Gegner raus", „Landen im Gold-Ring", „Gewinne mit einem 💧-Wesen". Kein Druck: keine verfallenden Serien, kein Countdown.
- **Sammel-Album:** 24 Wesen (8 je Element), Schatten-Umrisse zeigen, was noch fehlt. Anbindung ans vorhandene **Sticker-Album**.
- **Geschwister-Duell:** Thea gegen Emil am selben Tablet, jeder mit seinem eigenen Team – das Team zeigt stolz, was man erreicht hat.

## MVP-Umfang – 100 % realisierbar mit unserem Stack

**Alles bleibt in der bestehenden Spielewelt** (React/TS + PHP/SQLite), keine neuen Bibliotheken, keine Fremddienste.

| Teil | Wie | Risiko |
|---|---|---|
| Arena + Physik | Canvas 2D, eigene Mini-Physik (Kreise, Reibung, Stöße, Schüssel-Neigung, Drall-Kurve) ~200 Zeilen, **rein + mit Node getestet** | gering – Kreisphysik ist überschaubar |
| Steuerung | Pointer-Events: Schleuder-Ziehen + Drall-Tippen, funktioniert mit Finger und Maus | gering |
| Wesen-Grafik | **im Code gezeichnete SVG-Wesen** (Körper, Augen, Element-Merkmale, Farbe) – 24 Varianten aus Bausteinen, Verwandlung = mehr Details | gering, kein Bilder-Asset nötig |
| Eule als Gegner | zielt per Simulation (probiert 30 Würfe virtuell, nimmt den besten) + Zufallsstreuung je Schwierigkeit | gering, Physik ist deterministisch |
| Fortschritt | neue Tabellen `creature_owned`, `wirbel_progress` (Funken, Pfad-Sterne, Aufgaben); SQLite-3.7-tauglich | gering, Muster wie Sticker |
| Lobby | `GameLobby` wie bei allen Spielen: Wie letztes Mal / Neuer Kampf / Abenteuer-Pfad | keins |

**Bewusst NICHT im MVP:** Online-Duell über zwei Tablets, Animationen mit Sprites, Sound-Musik, Handel zwischen Kindern. Alles später andockbar.

## Bauplan in 4 Etappen (jede einzeln spielbar + deploybar)

1. **Wurf & Physik** – Arena, Schleuder, Drall, Punkte-Ringe, 1 Partie gegen Eule mit festen Wesen. *→ Geschick testen: Macht es Spaß?*
2. **Wesen & Elemente** – 3 Werte, Element-Vorteil, Plopp-Animation, 9 Wesen.
3. **Sammeln & Wachsen** – Anfänger-Set, Erfahrung, Verwandlung, Funken, Kugel-Laden, Album, Server-Speicher.
4. **Abenteuer** – 10 Arenen-Pfad mit Bossen, Tagesaufgaben, Sticker-Anbindung, 24 Wesen komplett.

Nach Etappe 1 entscheiden Thea & Emil, ob das Gefühl stimmt – erst dann investieren wir in Sammeln & Story.
