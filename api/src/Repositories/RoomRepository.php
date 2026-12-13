<?php

declare(strict_types=1);

namespace Spiele\Repositories;

use PDO;

/** Online-Räume + Sitzplätze. Spielzustand liegt als JSON in rooms.state. */
final class RoomRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /** @return array<string, mixed>|null */
    public function find(string $code): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM rooms WHERE code = ?');
        $stmt->execute([$code]);
        return $stmt->fetch() ?: null;
    }

    public function exists(string $code): bool
    {
        return $this->find($code) !== null;
    }

    /** @param array<string, mixed> $options */
    public function create(string $code, string $gameId, int $hostId, array $options): void
    {
        $now = time();
        $this->pdo->prepare(
            "INSERT INTO rooms (code, game_id, host_id, status, options, created_at, updated_at) VALUES (?, ?, ?, 'waiting', ?, ?, ?)"
        )->execute([$code, $gameId, $hostId, json_encode($options, JSON_UNESCAPED_UNICODE), $now, $now]);
        $this->addPlayer($code, $hostId, 0);
    }

    /** @param array<string, mixed>|null $state */
    public function save(string $code, string $status, ?array $state): void
    {
        $this->pdo->prepare('UPDATE rooms SET status = ?, state = ?, version = version + 1, updated_at = ? WHERE code = ?')
            ->execute([$status, $state === null ? null : json_encode($state, JSON_UNESCAPED_UNICODE), time(), $code]);
    }

    public function setStatus(string $code, string $status): void
    {
        $this->pdo->prepare('UPDATE rooms SET status = ?, version = version + 1, updated_at = ? WHERE code = ?')
            ->execute([$status, time(), $code]);
    }

    public function touch(string $code): void
    {
        $this->pdo->prepare('UPDATE rooms SET version = version + 1, updated_at = ? WHERE code = ?')->execute([time(), $code]);
    }

    /** @return int[] Sitzreihenfolge */
    public function playerIds(string $code): array
    {
        $stmt = $this->pdo->prepare('SELECT user_id FROM room_players WHERE room_code = ? ORDER BY seat');
        $stmt->execute([$code]);
        return array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    public function addPlayer(string $code, int $userId, int $seat): void
    {
        $this->pdo->prepare('INSERT INTO room_players (room_code, user_id, seat) VALUES (?, ?, ?)')->execute([$code, $userId, $seat]);
    }

    public function removePlayer(string $code, int $userId): void
    {
        $this->pdo->prepare('DELETE FROM room_players WHERE room_code = ? AND user_id = ?')->execute([$code, $userId]);
    }

    /**
     * Was die Lobby einem Spieler zeigt: eigene wartende/laufende Räume + fremde wartende,
     * die gerade aktiv sind. Beendete und geschlossene Räume nie. Optional nur ein Spiel.
     * @return string[]
     */
    public function listCodesFor(int $userId, int $waitingSince, ?string $gameId = null): array
    {
        $mine = 'EXISTS (SELECT 1 FROM room_players p WHERE p.room_code = r.code AND p.user_id = ?)';
        $sql = "SELECT r.code FROM rooms r
             WHERE ((r.status = 'waiting' AND (r.updated_at > ? OR {$mine})) OR (r.status = 'playing' AND {$mine}))";
        $args = [$waitingSince, $userId, $userId];
        if ($gameId !== null) {
            $sql .= ' AND r.game_id = ?';
            $args[] = $gameId;
        }
        $stmt = $this->pdo->prepare($sql . ' ORDER BY r.updated_at DESC LIMIT 20');
        $stmt->execute($args);
        return array_map('strval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    /**
     * Räume, die hängen: zu lange wartend, zu lange ohne Zug, Ergebnis zu lange liegen gelassen,
     * oder Partie/Ergebnis mit weniger als zwei Spielern (jemand ist weg).
     * @return string[]
     */
    public function staleCodes(int $waitingBefore, int $playingBefore, int $finishedBefore): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT code FROM rooms
             WHERE (status = 'waiting' AND updated_at < ?)
                OR (status = 'playing' AND updated_at < ?)
                OR (status = 'finished' AND updated_at < ?)
                OR (status IN ('playing', 'finished') AND (SELECT COUNT(*) FROM room_players p WHERE p.room_code = rooms.code) < 2)"
        );
        $stmt->execute([$waitingBefore, $playingBefore, $finishedBefore]);
        return array_map('strval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    /** @param string[] $codes */
    public function closeMany(array $codes): void
    {
        foreach (array_chunk($codes, 200) as $chunk) {
            $marks = implode(',', array_fill(0, count($chunk), '?'));
            $this->pdo->prepare("UPDATE rooms SET status = 'closed', version = version + 1, updated_at = ? WHERE code IN ({$marks})")
                ->execute([time(), ...$chunk]);
        }
    }

    /** Ein Gastgeber hat höchstens einen wartenden Raum, und alte Ergebnisse sind mit neuem Raum erledigt. */
    public function closeOpenOfHost(int $hostId): void
    {
        $this->pdo->prepare("UPDATE rooms SET status = 'closed', version = version + 1, updated_at = ? WHERE host_id = ? AND status IN ('waiting', 'finished')")
            ->execute([time(), $hostId]);
    }

    /** Für die Verwaltung: alle nicht geschlossenen Räume. @return array<int, array<string, mixed>> */
    public function listOpen(): array
    {
        return $this->pdo->query(
            "SELECT code, game_id, host_id, status, created_at, updated_at FROM rooms WHERE status <> 'closed' ORDER BY updated_at DESC LIMIT 200"
        )->fetchAll();
    }

    public function purgeClosed(int $closedBefore, int $anyBefore): void
    {
        $this->pdo->prepare("DELETE FROM rooms WHERE (status = 'closed' AND updated_at < ?) OR updated_at < ?")
            ->execute([$closedBefore, $anyBefore]);
    }
}
