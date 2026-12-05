<?php

declare(strict_types=1);

namespace Spiele\Repositories;

use PDO;
use Spiele\Models\User;

final class UserRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function count(): int
    {
        return (int) $this->pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
    }

    public function countAdmins(): int
    {
        return (int) $this->pdo->query("SELECT COUNT(*) FROM users WHERE role = 'admin'")->fetchColumn();
    }

    /** @return User[] */
    public function all(): array
    {
        $rows = $this->pdo->query('SELECT * FROM users ORDER BY sort, id')->fetchAll();
        return array_map([User::class, 'fromRow'], $rows);
    }

    public function find(int $id): ?User
    {
        $stmt = $this->pdo->prepare('SELECT * FROM users WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? User::fromRow($row) : null;
    }

    public function nameTaken(string $name, int $exceptId = 0): bool
    {
        $stmt = $this->pdo->prepare('SELECT COUNT(*) FROM users WHERE name = ? COLLATE NOCASE AND id <> ?');
        $stmt->execute([$name, $exceptId]);
        return (int) $stmt->fetchColumn() > 0;
    }

    /** @param array{name: string, role: string, avatar: string, color: string, age: int|null} $f */
    public function create(array $f, string $pinHash): int
    {
        $sort = (int) $this->pdo->query('SELECT COALESCE(MAX(sort), 0) + 1 FROM users')->fetchColumn();
        $this->pdo->prepare(
            'INSERT INTO users (name, role, avatar, color, age, pin_hash, sort, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([$f['name'], $f['role'], $f['avatar'], $f['color'], $f['age'], $pinHash, $sort, time()]);
        return (int) $this->pdo->lastInsertId();
    }

    /** @param array{name: string, role: string, avatar: string, color: string, age: int|null} $f */
    public function update(int $id, array $f): void
    {
        $this->pdo->prepare('UPDATE users SET name = ?, role = ?, avatar = ?, color = ?, age = ? WHERE id = ?')
            ->execute([$f['name'], $f['role'], $f['avatar'], $f['color'], $f['age'], $id]);
    }

    public function setPin(int $id, string $pinHash): void
    {
        $this->pdo->prepare('UPDATE users SET pin_hash = ?, failed_attempts = 0, locked_until = 0, lock_level = 0 WHERE id = ?')
            ->execute([$pinHash, $id]);
    }

    public function recordFailure(int $id, int $failedAttempts, int $lockedUntil, int $lockLevel): void
    {
        $this->pdo->prepare('UPDATE users SET failed_attempts = ?, locked_until = ?, lock_level = ? WHERE id = ?')
            ->execute([$failedAttempts, $lockedUntil, $lockLevel, $id]);
    }

    public function resetFailures(int $id): void
    {
        $this->pdo->prepare('UPDATE users SET failed_attempts = 0, locked_until = 0, lock_level = 0 WHERE id = ?')->execute([$id]);
    }

    public function delete(int $id): void
    {
        $this->pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
    }

    /** @param int[] $orderedIds */
    public function reorder(array $orderedIds): void
    {
        $stmt = $this->pdo->prepare('UPDATE users SET sort = ? WHERE id = ?');
        foreach (array_values($orderedIds) as $i => $id) {
            $stmt->execute([$i, $id]);
        }
    }
}
