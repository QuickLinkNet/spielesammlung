<?php

declare(strict_types=1);

namespace Spiele\Repositories;

use PDO;

final class ResultRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /**
     * Ergebnisse einer Runde speichern. Unbekannte Konten werden still übersprungen.
     *
     * @param array<int, array{userId: int, score: int, won: bool}> $results
     */
    public function insertRound(string $gameId, string $mode, array $results, ?int $effort): void
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO game_results (game_id, user_id, mode, players, score, won, effort, played_at)
             SELECT ?, id, ?, ?, ?, ?, ?, ? FROM users WHERE id = ?'
        );
        $players = count($results);
        foreach ($results as $res) {
            $stmt->execute([
                $gameId, $mode, $players, $res['score'], $res['won'] ? 1 : 0,
                $players === 1 ? $effort : null, time(), $res['userId'],
            ]);
        }
    }

    /** @return array<string, array<string, array{played: int, won: int, bestEffort: int|null}>> */
    public function summary(): array
    {
        $rows = $this->pdo->query(
            'SELECT user_id, game_id, COUNT(*) AS played, SUM(won) AS won, MIN(effort) AS best
             FROM game_results GROUP BY user_id, game_id'
        )->fetchAll();
        $stats = [];
        foreach ($rows as $row) {
            $stats[(string) $row['user_id']][(string) $row['game_id']] = [
                'played' => (int) $row['played'],
                'won' => (int) $row['won'],
                'bestEffort' => $row['best'] === null ? null : (int) $row['best'],
            ];
        }
        return $stats;
    }

    public function deleteAll(?int $userId = null): void
    {
        if ($userId === null) {
            $this->pdo->exec('DELETE FROM game_results');
            return;
        }
        $this->pdo->prepare('DELETE FROM game_results WHERE user_id = ?')->execute([$userId]);
    }
}
