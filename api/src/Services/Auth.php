<?php

declare(strict_types=1);

namespace Spiele\Services;

use PDO;
use Spiele\Support\HttpError;
use Spiele\Support\Request;

final class Auth
{
    private const MAX_ATTEMPTS = 5;
    private const LOCK_SECONDS = 120;

    public const PUBLIC_COLUMNS = 'id, name, role, avatar, color, age';

    public function __construct(private readonly PDO $pdo, private readonly int $sessionDays)
    {
    }

    /** @return array{token: string, user: array<string, mixed>} */
    public function login(int $userId, string $pin): array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM users WHERE id = ?');
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        if (!$user) {
            throw new HttpError(404, 'UNKNOWN_USER', 'Dieses Konto gibt es nicht.');
        }
        $now = time();
        if ((int) $user['locked_until'] > $now) {
            $wait = (int) $user['locked_until'] - $now;
            throw new HttpError(429, 'LOCKED', "Zu oft falsch. Bitte {$wait} Sekunden warten.");
        }
        if (!password_verify($pin, (string) $user['pin_hash'])) {
            $fails = (int) $user['failed_attempts'] + 1;
            $lock = $fails >= self::MAX_ATTEMPTS ? $now + self::LOCK_SECONDS : 0;
            $this->pdo->prepare('UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?')
                ->execute([$lock ? 0 : $fails, $lock, $userId]);
            throw new HttpError(401, 'WRONG_PIN', 'Die PIN stimmt nicht.');
        }
        $this->pdo->prepare('UPDATE users SET failed_attempts = 0, locked_until = 0 WHERE id = ?')->execute([$userId]);

        $token = bin2hex(random_bytes(32));
        $this->pdo->prepare('INSERT INTO sessions (token_hash, user_id, created_at, last_seen_at) VALUES (?, ?, ?, ?)')
            ->execute([hash('sha256', $token), $userId, $now, $now]);

        return ['token' => $token, 'user' => $this->publicUser($userId)];
    }

    public function logout(Request $request): void
    {
        if ($request->token) {
            $this->pdo->prepare('DELETE FROM sessions WHERE token_hash = ?')->execute([hash('sha256', $request->token)]);
        }
    }

    /** @return array<string, mixed>|null */
    public function current(Request $request): ?array
    {
        if (!$request->token) {
            return null;
        }
        $hash = hash('sha256', $request->token);
        $stmt = $this->pdo->prepare(
            'SELECT u.id, u.name, u.role, u.avatar, u.color, u.age, s.last_seen_at
             FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?'
        );
        $stmt->execute([$hash]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        $now = time();
        if ((int) $row['last_seen_at'] < $now - $this->sessionDays * 86400) {
            $this->pdo->prepare('DELETE FROM sessions WHERE token_hash = ?')->execute([$hash]);
            return null;
        }
        // Nur einmal pro Stunde schreiben, damit Polling die DB nicht dauernd sperrt.
        if ((int) $row['last_seen_at'] < $now - 3600) {
            $this->pdo->prepare('UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?')->execute([$now, $hash]);
        }
        unset($row['last_seen_at']);
        return self::cast($row);
    }

    /** @return array<string, mixed> */
    public function require(Request $request): array
    {
        return $this->current($request) ?? throw new HttpError(401, 'UNAUTHENTICATED', 'Bitte anmelden.');
    }

    /** @return array<string, mixed> */
    public function requireAdmin(Request $request): array
    {
        $user = $this->require($request);
        if ($user['role'] !== 'admin') {
            throw new HttpError(403, 'FORBIDDEN', 'Nur für Eltern.');
        }
        return $user;
    }

    /** @return array<string, mixed> */
    public function publicUser(int $id): array
    {
        $stmt = $this->pdo->prepare('SELECT ' . self::PUBLIC_COLUMNS . ' FROM users WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch() ?: throw new HttpError(404, 'UNKNOWN_USER', 'Dieses Konto gibt es nicht.');
        return self::cast($row);
    }

    /** @param array<string, mixed> $row @return array<string, mixed> */
    public static function cast(array $row): array
    {
        $row['id'] = (int) $row['id'];
        $row['age'] = $row['age'] === null ? null : (int) $row['age'];
        return $row;
    }
}
