<?php

declare(strict_types=1);

namespace Spiele\Services;

use Spiele\Core\HttpException;
use Spiele\Core\Request;
use Spiele\Models\User;
use Spiele\Repositories\LoginAttemptRepository;
use Spiele\Repositories\SessionRepository;
use Spiele\Repositories\UserRepository;
use WeakMap;

/**
 * PIN-Anmeldung mit zwei Bremsen:
 *  - pro Konto: nach 5 Fehlversuchen gesperrt, jede weitere Sperre doppelt so lang (1 Min … 30 Min)
 *  - pro IP: höchstens 30 Fehlversuche in 15 Minuten (gegen Durchprobieren aller Konten)
 */
final class AuthService
{
    public const MAX_ATTEMPTS = 5;
    private const BASE_LOCK_SECONDS = 60;
    private const MAX_LOCK_SECONDS = 1800;
    public const IP_WINDOW_SECONDS = 900;
    public const IP_MAX_FAILURES = 30;
    private const TOUCH_INTERVAL = 3600;

    /** Je Request gemerkt, damit mehrfaches requireUser() nur einmal die DB fragt. @var WeakMap<Request, array{0: User|null}> */
    private WeakMap $cache;

    public function __construct(
        private readonly UserRepository $users,
        private readonly SessionRepository $sessions,
        private readonly LoginAttemptRepository $attempts,
        private readonly int $sessionDays,
    ) {
        $this->cache = new WeakMap();
    }

    /** @return array{token: string, user: User} */
    public function login(int $userId, string $pin, string $ip): array
    {
        $now = time();
        if ($this->attempts->countSince($ip, $now - self::IP_WINDOW_SECONDS) >= self::IP_MAX_FAILURES) {
            throw new HttpException(429, 'TOO_MANY_ATTEMPTS', 'Zu viele Versuche. Bitte später nochmal probieren.');
        }
        $user = $this->users->find($userId) ?? throw HttpException::notFound('UNKNOWN_USER', 'Dieses Konto gibt es nicht.');
        if ($user->lockedUntil > $now) {
            $wait = $user->lockedUntil - $now;
            $text = $wait > 90 ? ceil($wait / 60) . ' Minuten' : $wait . ' Sekunden';
            throw new HttpException(429, 'LOCKED', "Zu oft falsch. Bitte {$text} warten.");
        }
        if (!password_verify($pin, $user->pinHash)) {
            $this->attempts->record($ip);
            $this->registerFailure($user, $now);
            throw new HttpException(401, 'WRONG_PIN', 'Die PIN stimmt nicht.');
        }

        $this->users->resetFailures($user->id);
        if (password_needs_rehash($user->pinHash, PASSWORD_DEFAULT)) {
            $this->users->setPin($user->id, password_hash($pin, PASSWORD_DEFAULT));
        }
        $token = bin2hex(random_bytes(32));
        $this->sessions->create($user->id, $token);
        return ['token' => $token, 'user' => $user];
    }

    private function registerFailure(User $user, int $now): void
    {
        $fails = $user->failedAttempts + 1;
        if ($fails < self::MAX_ATTEMPTS) {
            $this->users->recordFailure($user->id, $fails, 0, $user->lockLevel);
            return;
        }
        $seconds = min(self::MAX_LOCK_SECONDS, self::BASE_LOCK_SECONDS * (2 ** $user->lockLevel));
        $this->users->recordFailure($user->id, 0, $now + $seconds, $user->lockLevel + 1);
    }

    public function logout(Request $request): void
    {
        if ($request->token !== null) {
            $this->sessions->delete($request->token);
        }
    }

    public function current(Request $request): ?User
    {
        $token = $request->token;
        if ($token === null || preg_match('/^[a-f0-9]{64}$/', $token) !== 1) {
            return null;
        }
        if (!isset($this->cache[$request])) {
            $this->cache[$request] = [$this->resolve($request)];
        }
        return $this->cache[$request][0];
    }

    private function resolve(Request $request): ?User
    {
        $session = $this->sessions->find((string) $request->token);
        if ($session === null) {
            return null;
        }
        $now = time();
        if ($session['last_seen_at'] < $now - $this->sessionDays * 86400) {
            $this->sessions->delete($request->token);
            return null;
        }
        // Nur selten schreiben, damit Polling die Datenbank nicht dauernd sperrt.
        if ($session['last_seen_at'] < $now - self::TOUCH_INTERVAL) {
            $this->sessions->touch($request->token);
        }
        return $this->users->find($session['user_id']);
    }

    public function requireUser(Request $request): User
    {
        return $this->current($request) ?? throw HttpException::unauthorized();
    }

    public function requireAdmin(Request $request): User
    {
        $user = $this->requireUser($request);
        if (!$user->isAdmin()) {
            throw HttpException::forbidden();
        }
        return $user;
    }
}
