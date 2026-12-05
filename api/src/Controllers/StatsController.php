<?php

declare(strict_types=1);

namespace Spiele\Controllers;

use PDO;
use Spiele\Services\Auth;
use Spiele\Support\HttpError;
use Spiele\Support\Request;

/** Spielergebnisse (dauerhaft in SQLite) + App-Einstellungen. */
final class StatsController
{
    public function __construct(private readonly PDO $pdo, private readonly Auth $auth)
    {
    }

    /** Ergebnis eines Spiels am selben Gerät melden. Online-Spiele schreibt der Server selbst. */
    public function record(Request $r): array
    {
        $this->auth->require($r);
        $gameId = preg_replace('/[^a-z0-9-]/', '', $r->str('gameId')) ?: throw new HttpError(422, 'GAME', 'gameId fehlt.');
        $results = $r->body['results'] ?? [];
        if (!is_array($results) || $results === [] || count($results) > 8) {
            throw new HttpError(422, 'RESULTS', 'Ungültige Ergebnisse.');
        }
        $effort = isset($r->body['effort']) ? (int) $r->body['effort'] : null;
        self::insertResults($this->pdo, $gameId, 'lokal', $results, $effort);
        return ['ok' => true];
    }

    /** @param array<int, array{userId: int|string, score?: int, won?: bool}> $results */
    public static function insertResults(PDO $pdo, string $gameId, string $mode, array $results, ?int $effort): void
    {
        $stmt = $pdo->prepare(
            'INSERT INTO game_results (game_id, user_id, mode, players, score, won, effort, played_at)
             SELECT ?, id, ?, ?, ?, ?, ?, ? FROM users WHERE id = ?'
        );
        $players = count($results);
        foreach ($results as $res) {
            $stmt->execute([
                $gameId, $mode, $players, (int) ($res['score'] ?? 0), !empty($res['won']) ? 1 : 0,
                $players === 1 ? $effort : null, time(), (int) $res['userId'],
            ]);
        }
    }

    /** Übersicht: pro Spieler und Spiel gespielt / gewonnen / Rekord (wenigste Züge allein). */
    public function stats(): array
    {
        // Öffentlich lesbar: der Anmeldebildschirm zeigt die Sterne schon vor dem Login.
        $rows = $this->pdo->query(
            'SELECT user_id, game_id, COUNT(*) AS played, SUM(won) AS won, MIN(effort) AS best
             FROM game_results GROUP BY user_id, game_id'
        )->fetchAll();
        $stats = [];
        foreach ($rows as $row) {
            $stats[(string) $row['user_id']][$row['game_id']] = [
                'played' => (int) $row['played'],
                'won' => (int) $row['won'],
                'bestEffort' => $row['best'] === null ? null : (int) $row['best'],
            ];
        }
        return ['stats' => (object) $stats];
    }

    public function resetStats(Request $r): array
    {
        $this->auth->requireAdmin($r);
        $this->pdo->exec('DELETE FROM game_results');
        return ['ok' => true];
    }

    public function settings(Request $r): array
    {
        $this->auth->require($r);
        $stmt = $this->pdo->query("SELECT value FROM settings WHERE key = 'disabled_games'");
        $value = $stmt->fetchColumn();
        return ['disabledGames' => $value ? json_decode((string) $value, true) : []];
    }

    public function saveSettings(Request $r): array
    {
        $this->auth->requireAdmin($r);
        $games = array_values(array_filter((array) ($r->body['disabledGames'] ?? []), 'is_string'));
        // Kein UPSERT (SQLite 3.7): ersetzen per DELETE + INSERT.
        $this->pdo->exec("DELETE FROM settings WHERE key = 'disabled_games'");
        $this->pdo->prepare("INSERT INTO settings (key, value) VALUES ('disabled_games', ?)")->execute([json_encode($games)]);
        return ['disabledGames' => $games];
    }
}
