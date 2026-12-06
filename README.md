# 🎲 Spielewelt

Eine kleine, kinderfreundliche Spielesammlung für Tablets – zum Selbsthosten.
Kinder melden sich mit Bild + 4-stelliger PIN an, Eltern verwalten Konten und Spiele.
Erstes Spiel: **Memory** – allein, zusammen an einem Tablet (bis 4) oder **jeder am eigenen Tablet** (online).

**Technik:** React 19 + TypeScript + Vite · PHP 8.1+ (getestet mit 8.3) · SQLite (legt sich selbst an und migriert sich selbst) · kein Composer, keine Fremd-Dienste.

---

## Schnellstart (lokal, 3 Minuten)

Voraussetzungen: Node.js 20+, PHP 8.1+ mit `pdo_sqlite`.

```bash
git clone <repo-url> spiele && cd spiele
npm install
cp api/config/accounts.example.json api/config/accounts.json   # Namen + PINs anpassen!
npm run api     # Terminal 1: PHP-API auf http://127.0.0.1:8096
npm run dev     # Terminal 2: App auf http://localhost:5180
```

Beim ersten Aufruf legt die API `api/storage/spiele.sqlite` an, spielt die Migrationen ein und
erstellt die Konten aus `accounts.json`.

## Konten einrichten (`api/config/accounts.json`)

Die Datei ist **privat** (steht in `.gitignore`) und wird **nur beim allerersten Start** gelesen.
Danach pflegst du Konten in der App unter **⚙️ Verwaltung** (nur für Eltern-Konten sichtbar).

```json
{
  "accounts": [
    { "name": "Mama",   "role": "admin", "pin": "1234", "avatar": "👩", "color": "#9b6bff" },
    { "name": "Kind 1", "role": "kind",  "pin": "1111", "avatar": "🦄", "color": "#ff6b9a", "age": 7 }
  ]
}
```

| Feld | Bedeutung |
|---|---|
| `name` | Anzeigename (eindeutig) |
| `role` | `admin` = Eltern (Verwaltung), `kind` = spielt nur |
| `pin` | genau 4 Ziffern (wird nur gehasht gespeichert) |
| `avatar`, `color` | Emoji und Farbe der Kachel |
| `age` | optional; schlägt den passenden Schwierigkeitsgrad vor |

- **Konten neu einlesen:** `api/storage/spiele.sqlite` löschen → beim nächsten Aufruf wird alles neu angelegt (Ergebnisse sind dann weg).
- **PIN vergessen:** `php api/bin/set-pin.php "Mama" 4711`
- 5× falsche PIN → das Konto ist 2 Minuten gesperrt.

## Selbst hosten

Jeder Webspace mit **PHP 8.1+, pdo_sqlite und Apache (.htaccess)** reicht – auch in einem Unterordner.

```bash
npm run build:deploy     # baut alles nach deploy/
```

**Variante A – per FTP-Skript:** `.env.deploy.example` nach `.env.deploy` kopieren, Zugangsdaten und
`REMOTE_BASE_DIR` eintragen, dann:

```bash
npm run deploy           # baut + lädt deploy/ hoch
```

**Variante B – von Hand:** Inhalt von `deploy/` in einen Ordner auf dem Webspace kopieren. Fertig.

Wichtig:
- `api/storage/` muss für PHP **beschreibbar** sein (Datenbank + Logs). Das Deploy-Skript fasst diesen Ordner nie an – Updates überschreiben keine Daten.
- `api/config/accounts.json` (und optional `api/.env`) werden mit hochgeladen, damit der Server die Erst-Konten anlegen kann.
- `.htaccess`-Dateien sperren `src/`, `config/`, `storage/` usw. für den Browser. Bei nginx diese Ordner selbst sperren und alle `/api/*`-Aufrufe an `api/index.php` leiten.
- Optionale Server-Einstellungen: `api/.env.example` → `api/.env` (DB-Pfad, Sitzungsdauer …).

## Auf die Tablets bringen

`npm run qr` erzeugt `qr-code.png` für `PUBLIC_APP_URL` (der QR-Code steht auch in der Verwaltung).
Mit der Tablet-Kamera scannen, dann als App installieren – sie startet danach im Vollbild ohne Adressleiste
und bleibt angemeldet:

- **Android/Chrome:** Konto-Menü oben rechts → **„📲 Als App installieren“** (oder Chrome-Menü → „App installieren“)
- **iPad/iPhone (Safari):** Teilen ⬆️ → **„Zum Home-Bildschirm“** (Anleitung steht auch im Konto-Menü)

PWA-Teile: `public/manifest.webmanifest`, `public/sw.js` (Offline-Speicher fürs App-Gerüst; `api/` wird nie
gespeichert), Icons in `public/icons/` (neu erzeugen: `python scripts/make-icons.py`). Alle Pfade sind relativ –
die App läuft unter `/apps/spiele/` genauso wie später auf einer eigenen Subdomain (Service Worker braucht HTTPS).

## Aufbau

```
api/                      PHP-Backend, eigenes Mini-MVC ohne Composer (wird 1:1 deployt)
  index.php               Front-Controller → Spiele\Core\App
  config/routes.php       alle Routen an einer Stelle
  src/Core/               App, Router, Request/Response, Container, Database (Migrationen), Validator
  src/Controllers/        dünn: Eingaben prüfen → Service aufrufen
  src/Services/           Regeln: AuthService (Sperren), AccountService, RoomService
  src/Repositories/       nur SQL
  src/Games/              serverseitige Spielregeln (GameEngine-Interface, MemoryEngine, GameRegistry)
  database/migrations/    *.sql, werden automatisch der Reihe nach eingespielt
  tests/run.php           Rundum-Test ohne Webserver (php api/tests/run.php)
  bin/set-pin.php         Notfall: PIN per Kommandozeile setzen
  config/                 accounts.example.json (+ privat: accounts.json)
  storage/                SQLite + Logs (nie im Repo, nie überschrieben)
src/                      React-Frontend
  app/                    App, Routen, ErrorBoundary
  core/                   API-Client, Auth, Feedback (Toasts/Dialoge), Hooks, Typen
  components/             atoms / molecules / organisms / templates (Atomic Design)
  pages/                  Login (PIN), Spiele, Spiel, Verwaltung
  games/registry.ts       ← zentrale Spiele-Liste
  games/memory/           Memory: model/, components/, modes/ (lokal), online/
scripts/                  build-deploy, deploy (FTP), qr
```

**SQLite-Hinweis:** Viele Hoster haben sehr alte SQLite-Versionen (z. B. 3.7). Deshalb verzichtet das
Schema auf UPSERT, `RETURNING`, JSON-Funktionen und Window-Functions – bitte bei neuen Migrationen auch.

## Ein neues Spiel hinzufügen

1. Ordner `src/games/<id>/` mit einer Komponente (default export), die `GameProps` bekommt:
   `me`, `accounts`, `onFinish(results, effort?)`, `onExit()`.
2. In `src/games/registry.ts` eintragen (`status: 'ready'`, `component: lazy(() => import(...))`).
3. Ergebnisse über `onFinish([{ userId, score, won }])` melden → Sterne und Statistik kommen automatisch.
4. Für Online-Mehrspieler: Regeln serverseitig wie `api/src/Games/MemoryEngine.php` + `GameEngine` implementieren und in `GameRegistry::default()` eintragen – Räume, Züge (`act`) und Ergebnisse laufen dann automatisch.

**Jedes Spiel startet in der Lobby** (`games/sdk/GameLobby`): offene/laufende Online-Spiele, „Neues Spiel“, „Wie letztes Mal“ (`games/sdk/lastConfig`, je Konto gemerkt) – Einstellungen erst danach. `LevelGame` und `BoardGame` machen das automatisch.

**Aufgaben-Spiele mit Stufen** (wie Rechen-Rakete und Buchstaben-Zoo) brauchen fast nur die eigene Logik:

- `games/sdk/LevelGame` – Einstellungen (1–2 Spieler, Stufe je Spieler nach Alter, Rundenlänge) → Runde → Nochmal
- `games/sdk/useTurnRound` – Abwechseln, richtig/falsch, Lösung zeigen, faires Ende, Punkte, Sounds
- `games/sdk/useRoundEnd` + `progression` – „Stufe wächst mit“: nach jeder Runde Auf-/Abstieg je Kind, gespeichert auf dem Server (`levels`)
- `stickers/` – Sticker-Album: Katalog (eine Seite je Spiel + Glitzer), Vergabe nach jeder Runde (1 normal, perfekt → selten, Level-Up → Glitzer), Album-Seite `/album`. Neues Spiel = neue Seite in `stickers/catalog.ts`
- `components/molecules/AnswerGrid`, `organisms/GameHud`, `organisms/GameResult` – gemeinsame Bausteine
- Eigener Teil: `model/tasks.ts` (reiner Aufgaben-Generator) + Runden-Ansicht. Vorlagen: `src/games/buchstaben/`, `src/games/muster/`; Aufgaben-Rahmen: `organisms/TaskFrame`.
**Brettspiele gegen Geschwister oder die Computer-Eule** (Drei gewinnt, Vier in einer Reihe, Würfel-Wettlauf, Schatzsuche):

- `games/sdk/board/BoardGame` – „Gegen wen?“ (Kinder/Eltern oder Eule leicht/schlau), Partie, Sieger + Sticker, Nochmal (Anfang wechselt)
- `games/sdk/board/useBotTurn` – die Eule „denkt“ kurz sichtbar nach und zieht dann
- Eigener Teil: reine Spiellogik inkl. Eule in `model/*.ts` (+ Test) und eine `…Round`-Komponente

- Reine Logik testet `*.test.ts` direkt mit Node (`npm run test:games`, läuft auch vor jedem Deploy).

## API (Kurzüberblick)

Alle Aufrufe unter `api/`, Anmeldung per Header `X-Auth-Token`.

| Methode | Pfad | Wer |
|---|---|---|
| GET | `status`, `accounts`, `stats` | öffentlich |
| POST | `auth/login` `{userId, pin}` | öffentlich (Sperre nach 5 Fehlern, IP-Drossel) |
| POST/GET | `auth/logout`, `auth/me` | angemeldet |
| POST | `results` · GET `settings` · GET `levels` · PUT `levels/{gameId}` · GET/POST `stickers` | angemeldet |
| GET/POST | `rooms`, `rooms/{code}`, `…/join`, `…/start`, `…/act`, `…/leave` | angemeldet |
| GET/POST | `admin/accounts` | Eltern |
| PUT/DELETE | `admin/accounts/{id}`, PUT `admin/accounts/{id}/pin`, PUT `admin/accounts/order` | Eltern |
| PUT | `admin/settings` · DELETE `admin/stats[?userId=]` | Eltern |
