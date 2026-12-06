<?php

declare(strict_types=1);

namespace Spiele\Repositories;

use PDO;

/** Aktuelle Stufe je Konto und Spiel. */
final class LevelRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /** @return array<string, array<string, string>> [userId][gameId] => level */
    public function all(): array
    {
        $out = [];
        foreach ($this->pdo->query('SELECT user_id, game_id, level FROM user_levels') as $row) {
            $out[(string) $row['user_id']][$row['game_id']] = $row['level'];
        }
        return $out;
    }

    /** @param array<int, string> $levels userId => level */
    public function save(string $gameId, array $levels): void
    {
        // INSERT OR REPLACE gibt es schon in SQLite 3.7 (anders als UPSERT).
        $stmt = $this->pdo->prepare('INSERT OR REPLACE INTO user_levels (user_id, game_id, level, updated_at) VALUES (?, ?, ?, ?)');
        foreach ($levels as $userId => $level) {
            $stmt->execute([$userId, $gameId, $level, time()]);
        }
    }
}
