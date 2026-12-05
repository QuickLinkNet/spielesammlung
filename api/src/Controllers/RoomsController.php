<?php

declare(strict_types=1);

namespace Spiele\Controllers;

use PDO;
use Spiele\Database\Database;
use Spiele\Games\MemoryEngine;
use Spiele\Services\Auth;
use Spiele\Support\HttpError;
use Spiele\Support\Request;

/** Online-Räume: jedes Kind spielt am eigenen Tablet, die Geräte fragen den Stand regelmäßig ab. */
final class RoomsController
{
    private const MAX_PLAYERS = 4;

    public function __construct(private readonly PDO $pdo, private readonly Auth $auth)
    {
    }

    /** Offene Räume zum Beitreten + eigene laufende Räume zum Wiedereinstieg. */
    public function open(Request $r): array
    {
        $me = $this->auth->require($r);
        $this->pdo->prepare('DELETE FROM rooms WHERE updated_at < ?')->execute([time() - 86400]);
        $stmt = $this->pdo->prepare(
            "SELECT DISTINCT r.code FROM rooms r LEFT JOIN room_players p ON p.room_code = r.code
             WHERE (r.status = 'waiting' AND r.updated_at > ?) OR (r.status = 'playing' AND p.user_id = ?)
             ORDER BY r.created_at DESC LIMIT 10"
        );
        $stmt->execute([time() - 1800, $me['id']]);
        return ['rooms' => array_map(fn ($code) => $this->load((string) $code), $stmt->fetchAll(PDO::FETCH_COLUMN))];
    }

    public function create(Request $r): array
    {
        $me = $this->auth->require($r);
        $faces = array_values(array_filter((array) ($r->body['faces'] ?? []), static fn ($f) => is_string($f) && mb_strlen($f) <= 8));
        $pairs = $r->int('pairs', 6);
        if ($pairs < 2 || $pairs > count($faces) || $pairs > 20) {
            throw new HttpError(422, 'OPTIONS', 'Ungültige Spieleinstellungen.');
        }
        $options = ['faces' => $faces, 'pairs' => $pairs, 'deckLabel' => mb_substr($r->str('deckLabel'), 0, 20)];

        return Database::exclusive($this->pdo, function () use ($me, $options) {
            do {
                $code = (string) random_int(1000, 9999);
                $exists = $this->pdo->prepare('SELECT COUNT(*) FROM rooms WHERE code = ?');
                $exists->execute([$code]);
            } while ((int) $exists->fetchColumn() > 0);
            $now = time();
            $this->pdo->prepare("INSERT INTO rooms (code, game_id, host_id, status, options, created_at, updated_at)
                VALUES (?, 'memory', ?, 'waiting', ?, ?, ?)")->execute([$code, $me['id'], json_encode($options), $now, $now]);
            $this->pdo->prepare('INSERT INTO room_players (room_code, user_id, seat) VALUES (?, ?, 0)')->execute([$code, $me['id']]);
            return ['room' => $this->load($code)];
        });
    }

    public function show(Request $r, array $p): array
    {
        $this->auth->require($r);
        $code = $p['code'];
        // Auflösen braucht einen Schreibzugriff – nur dann sperren, wenn wirklich etwas fällig ist.
        $room = $this->row($code);
        if ($room['status'] === 'playing') {
            $state = json_decode((string) $room['state'], true);
            if (count($state['open']) === 2 && microtime(true) >= $state['resolveAt']) {
                Database::exclusive($this->pdo, fn () => $this->mutate($code, static fn (array &$s) => null));
            }
        }
        return ['room' => $this->load($code)];
    }

    public function join(Request $r, array $p): array
    {
        $me = $this->auth->require($r);
        return Database::exclusive($this->pdo, function () use ($me, $p) {
            $room = $this->row($p['code']);
            $players = $this->playerIds($p['code']);
            if (!in_array($me['id'], $players, true)) {
                if ($room['status'] !== 'waiting') {
                    throw new HttpError(409, 'STARTED', 'Das Spiel hat schon angefangen.');
                }
                if (count($players) >= self::MAX_PLAYERS) {
                    throw new HttpError(409, 'FULL', 'Der Raum ist voll.');
                }
                $this->pdo->prepare('INSERT INTO room_players (room_code, user_id, seat) VALUES (?, ?, ?)')
                    ->execute([$p['code'], $me['id'], count($players)]);
                $this->touch($p['code']);
            }
            return ['room' => $this->load($p['code'])];
        });
    }

    public function leave(Request $r, array $p): array
    {
        $me = $this->auth->require($r);
        Database::exclusive($this->pdo, function () use ($me, $p) {
            $room = $this->row($p['code']);
            if ((int) $room['host_id'] === $me['id'] || $room['status'] === 'playing') {
                // Gastgeber geht oder jemand verlässt ein laufendes Spiel: Raum schließen.
                $this->pdo->prepare("UPDATE rooms SET status = 'closed', version = version + 1, updated_at = ? WHERE code = ?")
                    ->execute([time(), $p['code']]);
            } else {
                $this->pdo->prepare('DELETE FROM room_players WHERE room_code = ? AND user_id = ?')->execute([$p['code'], $me['id']]);
                $this->touch($p['code']);
            }
        });
        return ['ok' => true];
    }

    public function start(Request $r, array $p): array
    {
        $me = $this->auth->require($r);
        return Database::exclusive($this->pdo, function () use ($me, $p) {
            $room = $this->row($p['code']);
            if ((int) $room['host_id'] !== $me['id']) {
                throw new HttpError(403, 'NOT_HOST', 'Nur wer den Raum erstellt hat, kann starten.');
            }
            $players = $this->playerIds($p['code']);
            if (!in_array($room['status'], ['waiting', 'finished'], true) || count($players) < 2) {
                throw new HttpError(409, 'CANNOT_START', 'Es braucht mindestens zwei Spieler.');
            }
            $opt = json_decode((string) $room['options'], true);
            $state = MemoryEngine::create($opt['faces'], (int) $opt['pairs'], $players);
            $this->pdo->prepare("UPDATE rooms SET status = 'playing', state = ?, version = version + 1, updated_at = ? WHERE code = ?")
                ->execute([json_encode($state), time(), $p['code']]);
            return ['room' => $this->load($p['code'])];
        });
    }

    public function flip(Request $r, array $p): array
    {
        $me = $this->auth->require($r);
        $index = $r->int('index', -1);
        return Database::exclusive($this->pdo, function () use ($me, $p, $index) {
            $this->mutate($p['code'], static fn (array &$s) => MemoryEngine::flip($s, (int) $me['id'], $index, microtime(true)));
            return ['room' => $this->load($p['code'])];
        });
    }

    /** Zustand laden, ändern, auflösen, speichern; Spielende einmalig in die Statistik schreiben. */
    private function mutate(string $code, callable $change): void
    {
        $room = $this->row($code);
        if ($room['status'] !== 'playing') {
            throw new HttpError(409, 'NOT_PLAYING', 'Das Spiel läuft gerade nicht.');
        }
        $state = json_decode((string) $room['state'], true);
        $change($state);
        MemoryEngine::resolve($state, microtime(true));
        $status = 'playing';
        if ($state['finished']) {
            $status = 'finished';
            $scores = MemoryEngine::scores($state);
            $best = max($scores);
            $results = array_map(static fn ($id) => ['userId' => $id, 'score' => $scores[$id], 'won' => $scores[$id] === $best], $state['order']);
            StatsController::insertResults($this->pdo, 'memory', 'online', $results, null);
        }
        $this->pdo->prepare('UPDATE rooms SET state = ?, status = ?, version = version + 1, updated_at = ? WHERE code = ?')
            ->execute([json_encode($state), $status, time(), $code]);
    }

    private function row(string $code): array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM rooms WHERE code = ?');
        $stmt->execute([$code]);
        return $stmt->fetch() ?: throw new HttpError(404, 'NO_ROOM', 'Diesen Raum gibt es nicht (mehr).');
    }

    /** @return int[] */
    private function playerIds(string $code): array
    {
        $stmt = $this->pdo->prepare('SELECT user_id FROM room_players WHERE room_code = ? ORDER BY seat');
        $stmt->execute([$code]);
        return array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    private function touch(string $code): void
    {
        $this->pdo->prepare('UPDATE rooms SET version = version + 1, updated_at = ? WHERE code = ?')->execute([time(), $code]);
    }

    private function load(string $code): array
    {
        $room = $this->row($code);
        $opt = json_decode((string) $room['options'], true);
        $state = $room['state'] ? json_decode((string) $room['state'], true) : null;
        return [
            'code' => $room['code'],
            'status' => $room['status'],
            'hostId' => (int) $room['host_id'],
            'version' => (int) $room['version'],
            'deckLabel' => $opt['deckLabel'] ?? '',
            'pairs' => (int) $opt['pairs'],
            'playerIds' => $this->playerIds($code),
            'game' => $state ? MemoryEngine::view($state) : null,
        ];
    }
}
