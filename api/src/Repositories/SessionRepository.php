<?php

declare(strict_types=1);

namespace Spiele\Repositories;

use PDO;

/** Anmelde-Sitzungen. Gespeichert wird nur der SHA-256-Hash des Tokens. */
final class SessionRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function create(int $userId, string $token): void
    {
        $now = time();
        $this->pdo->prepare('INSERT INTO sessions (token_hash, user_id, created_at, last_seen_at) VALUES (?, ?, ?, ?)')
            ->execute([self::hash($token), $userId, $now, $now]);
    }

    /** @return array{user_id: int, last_seen_at: int}|null */
    public function find(string $token): ?array
    {
        $stmt = $this->pdo->prepare('SELECT user_id, last_seen_at FROM sessions WHERE token_hash = ?');
        $stmt->execute([self::hash($token)]);
        $row = $stmt->fetch();
        return $row ? ['user_id' => (int) $row['user_id'], 'last_seen_at' => (int) $row['last_seen_at']] : null;
    }

    public function touch(string $token): void
    {
        $this->pdo->prepare('UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?')->execute([time(), self::hash($token)]);
    }

    public function delete(string $token): void
    {
        $this->pdo->prepare('DELETE FROM sessions WHERE token_hash = ?')->execute([self::hash($token)]);
    }

    /** Alle Geräte eines Kontos abmelden (z. B. nach neuer PIN), optional außer dem aktuellen. */
    public function deleteForUser(int $userId, ?string $exceptToken = null): void
    {
        $this->pdo->prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?')
            ->execute([$userId, $exceptToken ? self::hash($exceptToken) : '']);
    }

    public function purgeOlderThan(int $timestamp): void
    {
        $this->pdo->prepare('DELETE FROM sessions WHERE last_seen_at < ?')->execute([$timestamp]);
    }

    private static function hash(string $token): string
    {
        return hash('sha256', $token);
    }
}
