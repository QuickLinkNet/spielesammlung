# Spiele – Spielewelt für Thea & Emil

Kinder-Spielesammlung für die Tablets. Vite + React + TypeScript, rein statisch (kein Backend).

**Live:** https://www.red-it.org/apps/Spiele/  ·  QR-Code: `npm run qr` → `qr-code.png`

## Befehle

| Befehl | Was |
|---|---|
| `npm run dev` | lokal starten (http://localhost:5180, auch im WLAN erreichbar) |
| `npm run build` | Typecheck + Build nach `dist/` |
| `npm run deploy` | baut und lädt per FTP nach `/html/apps/Spiele` (braucht `.env.deploy`) |
| `npm run qr` | QR-Code der Live-URL als PNG |

## Aufbau

```
src/
  core/        Typen, AppContext (Spieler, aktiver Spieler, Statistik), localStorage
  games/
    registry.ts   ← zentrale Spiele-Liste
    memory/       Memory (Setup, Brett, Spiel-Logik als Hook)
  components/  atoms / molecules / organisms (Atomic Design)
  pages/       Start (Wer spielt?), Spiele, Spiel, Eltern
```

- Routing per HashRouter (`#/spiele`, `#/spiel/memory`, `#/eltern`) → Server braucht keine Rewrites.
- Daten (Profile, Sterne, ausgeblendete Spiele) liegen pro Gerät im localStorage (`spielewelt.v1.*`).
- Eltern-Bereich: kleine Rechenaufgabe als Kindersicherung; Kinder bearbeiten, Spiele ein-/ausblenden, QR-Code, Sterne zurücksetzen.

## Neues Spiel hinzufügen

1. Ordner `src/games/<id>/` mit einer Komponente (default export), die `GameProps` annimmt:
   `player`, `allPlayers`, `onFinish(result, playerIds)`, `onExit()`.
2. In `src/games/registry.ts` eintragen: `status: 'ready'`, `component: lazy(() => import('./<id>/...'))`.
3. `npm run deploy`.

`onFinish` meldet `{ scores, winnerIds, effort? }` – daraus entstehen automatisch Sterne und Rekorde.
