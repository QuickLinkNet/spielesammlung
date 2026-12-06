<?php

declare(strict_types=1);

namespace Spiele\Repositories;

use PDO;

/** Gesammelte Sticker je Konto. Den Katalog kennt nur das Frontend. */
final class StickerRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /** @return array<string, array<string, int>> [userId][stickerId] => Anzahl */
    public function all(): array
    {
        $out = [];
        foreach ($this->pdo->query('SELECT user_id, sticker_id, count FROM user_stickers') as $row) {
            $out[(string) $row['user_id']][$row['sticker_id']] = (int) $row['count'];
        }
        return $out;
    }

    /** @param array<int, list<string>> $gifts userId => Sticker-IDs */
    public function add(array $gifts): void
    {
        // Kein UPSERT in SQLite 3.7: erst hochzählen, sonst neu anlegen.
        $bump = $this->pdo->prepare('UPDATE user_stickers SET count = count + 1 WHERE user_id = ? AND sticker_id = ?');
        $insert = $this->pdo->prepare('INSERT INTO user_stickers (user_id, sticker_id, count, first_at) VALUES (?, ?, 1, ?)');
        $this->pdo->beginTransaction();
        try {
            foreach ($gifts as $userId => $ids) {
                foreach ($ids as $id) {
                    $bump->execute([$userId, $id]);
                    if ($bump->rowCount() === 0) {
                        $insert->execute([$userId, $id, time()]);
                    }
                }
            }
            $this->pdo->commit();
        } catch (\Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }
}
