# Nachtschicht 7./8. Dezember 2026

Alles committet und am 8. Dezember 2026 **live deployt** (red-it.org/apps/spiele). Morgenbericht: docs/nachtschicht-bericht/.

| Schritt | Stand | Commit |
|---|---|---|
| Härtung „App wird zäh“ | fertig | 1aeaa6b |
| Master-Design (docs/MASTER-DESIGN.md) | fertig | ee79e66 |
| 🏝️ Wunderinsel (3D, allein + online) | fertig, im Browser getestet (Tablet/Handy, online mit 2 Geräten) | ee79e66 |
| ⛄ Schneemann-Raten (allein gegen Eule + online) | fertig, im Browser getestet (allein + online mit 2 Geräten) | aeb24be |
| 🕰️ Uhr-Profi (Stufen-Spiel: ablesen, Uhr finden, Zeiger drehen) | fertig, im Browser getestet (Tablet hoch/quer, Handy) | 51dd3c4 |
| Ladehärtung (Nachladen nach Deploy, Vorladen, SW v3) | fertig | 8a91eec |
| Drei gewinnt + Vier in einer Reihe online | fertig, mit 2 Geräten getestet | 42efedd |
| Würfel-Wettlauf (2–4) + Schatzsuche online | fertig, mit 2–3 Geräten getestet | 169ba22 |
| Lern-Duell (Rechnen, Buchstaben, Muster, Uhr) + kein Tablet-Teilen | fertig, mit 2 Geräten getestet | 6a89ec4 |

## Hinweise fürs Deployen
- Neue Abhängigkeit `three` (nur im Insel-Paket, wird erst beim Öffnen geladen).
- Frontend und Backend zusammen deployen (neue Engines in api/src/Games).
- Keine DB-Migration nötig.

## Ladehärtung (nach „ohne Ladeprobleme“)
- **Nach einem Deploy**: offene Tablets laden fehlende Spiel-Dateien nicht mehr ins Leere – einmal automatisch frisch laden (Sperre gegen Endlosschleife), sonst freundlicher „Nochmal laden“-Hinweis. Getestet: alter Tab + neuer Build → Spiel öffnet in neuer Version.
- **Vorladen im Leerlauf**: nach dem Start holt die App alle Spiele still nach (3D-Insel zuletzt, nicht im Datensparmodus) → danach öffnet jedes Spiel sofort, auch bei schwachem WLAN.
- **Service Worker v3**: speichert nie mehr eine HTML-Ersatzseite als Spiel-Datei (manche Server liefern sie statt 404).
- **Pakete**: three.js eigenes Paket (bleibt im Cache, wenn sich die Insel ändert), Verwaltung (QR-Code) eigenes Paket → Startpaket 107 → 95 kB gzip.

## Grundgesetz 1 nachgezogen: Brettspiele online
- ❌⭕ Drei gewinnt + 🔴🟡 Vier in einer Reihe: **online zu zweit**, jeder am eigenen Gerät; Server prüft jeden Zug (wer dran ist, besetzte Felder, volle Spalten), Anfang per Zufall, „Nochmal“ für den Gastgeber.
- Am Gerät gibt es bei diesen beiden nur noch die Eule als Gegner (kein Tablet-Teilen mehr, auch nicht über „Wie letztes Mal“).
- Gemeinsame Bausteine: `TwoPlayerBoard.php` (Server), `OnlineBoardRoom` (Frontend), Bretter als reine Anzeige (`TicBoard`, `ConnectBoard`).
- 🎲 Würfel-Wettlauf **online mit 2–4 Spielern**: der Server würfelt (keiner kann schummeln), alle Geräte sehen Würfel rollen und Figur hüpfen (mitzählen 1–6), Rauswerfen, Stern/Sechs = nochmal.
- 🏴‍☠️ Schatzsuche **online zu zweit**: beide verstecken gleichzeitig und geheim; der Server zeigt jedem nur die eigenen Verstecke (erst am Ende alles). Nach jedem Suchen bleibt das Ergebnis kurz stehen und wird vorgelesen; sucht der andere, sieht man live, wo er auf der eigenen Karte gräbt.
- `OnlineBoardRoom` ist jetzt für jedes rundenbasierte Spiel (2–4 Plätze, eigene Statuszeile, eigene Töne); `ActionInput.php` prüft Zahlen aus Spielzügen zentral.
- 🏁 **Lern-Duell online** für Rechen-Rakete, Buchstaben-Zoo, Muster-Meister und Uhr-Profi: jeder am eigenen Tablet auf **seiner** Stufe, gleiche Anzahl Aufgaben – wer zuerst am Ziel ist, gewinnt. Thea (7) und Emil (5) spielen so fair gegeneinander. Oben in der Kopfzeile läuft eine Mini-Rennbahn mit allen Spielern live mit. Die Stufe wächst auch im Duell.
- Damit ist Grundgesetz 1 überall erfüllt: **kein Spiel bietet mehr „zu mehreren am selben Gerät“** (auch Memory lokal nur noch allein; alte „Wie letztes Mal“-Einträge mit Geschwistern werden auf „allein“ gekürzt).
- Technik: `DuelEngine.php` (ein Motor für alle 4 Lernspiele, Server zählt mit, bremst Doppeltipper), `core/duel/context.ts` – `useTurnRound` meldet Antworten und stoppt, `GameHud` zeigt die Rennbahn; kein Spiel musste dafür mehr als 2 Zeilen ändern.
