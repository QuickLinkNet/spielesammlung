# Nachtschicht 7./8. Dezember 2026

Alles nur lokal committet – **nichts deployt** (wartet auf Go).

| Schritt | Stand | Commit |
|---|---|---|
| Härtung „App wird zäh“ | fertig | 1aeaa6b |
| Master-Design (docs/MASTER-DESIGN.md) | fertig | ee79e66 |
| 🏝️ Wunderinsel (3D, allein + online) | fertig, im Browser getestet (Tablet/Handy, online mit 2 Geräten) | ee79e66 |
| ⛄ Schneemann-Raten (allein gegen Eule + online) | fertig, im Browser getestet (allein + online mit 2 Geräten) | s. Log |
| 🕰️ Uhr-Profi (Stufen-Spiel: ablesen, Uhr finden, Zeiger drehen) | fertig, im Browser getestet (Tablet hoch/quer, Handy) | s. Log |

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
- Offen nach gleichem Muster: Rechen-Rakete, Buchstaben-Zoo, Muster-Meister haben noch „abwechselnd am selben Gerät“.
