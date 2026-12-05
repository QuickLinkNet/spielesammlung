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

    /** Offene Räume (wartend, frisch) + laufende Räume, in denen der Spieler sitzt. @return string[] */
    public function listCodesFor(int $userId, int $waitingSince): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT DISTINCT r.code, r.created_at FROM rooms r LEFT JOIN room_players p ON p.room_code = r.code
             WHERE (r.status = 'waiting' AND r.updated_at > ?) OR (r.status IN ('playing', 'finished') AND p.user_id = ?)
             ORDER BY r.created_at DESC LIMIT 12"
        );
        $stmt->execute([$waitingSince, $userId]);
        return array_map(static fn ($row) => (string) $row['code'], $stmt->fetchAll());
    }

    /** Ein Gastgeber hat höchstens einen wartenden Raum: ältere schließen. */
    public function closeWaitingOfHost(int $hostId): void
    {
        $this->pdo->prepare("UPDATE rooms SET status = 'closed', version = version + 1, updated_at = ? WHERE host_id = ? AND status = 'waiting'")
            ->execute([time(), $hostId]);
    }

    public function purgeOlderThan(int $timestamp): void
    {
        $this->pdo->prepare('DELETE FROM rooms WHERE updated_at < ?')->execute([$timestamp]);
    }
}
