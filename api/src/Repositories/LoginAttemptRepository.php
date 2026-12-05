<?php

declare(strict_types=1);

namespace Spiele\Repositories;

use PDO;

/** Fehlgeschlagene Anmeldungen je IP – bremst das Durchprobieren aller PINs. */
final class LoginAttemptRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function record(string $ip): void
    {
        $this->pdo->prepare('INSERT INTO login_attempts (ip, attempted_at) VALUES (?, ?)')->execute([$ip, time()]);
    }

    public function countSince(string $ip, int $since): int
    {
        $stmt = $this->pdo->prepare('SELECT COUNT(*) FROM login_attempts WHERE ip = ? AND attempted_at >= ?');
        $stmt->execute([$ip, $since]);
        return (int) $stmt->fetchColumn();
    }

    public function clear(string $ip): void
    {
        $this->pdo->prepare('DELETE FROM login_attempts WHERE ip = ?')->execute([$ip]);
    }

    public function purgeOlderThan(int $timestamp): void
    {
        $this->pdo->prepare('DELETE FROM login_attempts WHERE attempted_at < ?')->execute([$timestamp]);
    }
}
