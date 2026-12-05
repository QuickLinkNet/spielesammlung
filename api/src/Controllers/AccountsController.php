<?php

declare(strict_types=1);

namespace Spiele\Controllers;

use PDO;
use Spiele\Services\Auth;
use Spiele\Support\HttpError;
use Spiele\Support\Request;

/** Anmeldung + Kontenverwaltung (Verwaltung nur für Admins). */
final class AccountsController
{
    public function __construct(private readonly PDO $pdo, private readonly Auth $auth)
    {
    }

    public function status(): array
    {
        $count = (int) $this->pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
        return ['ready' => $count > 0, 'accounts' => $count, 'php' => PHP_VERSION];
    }

    /** Öffentliche Liste für den Anmeldebildschirm (ohne PIN-Daten). */
    public function list(): array
    {
        $rows = $this->pdo->query('SELECT ' . Auth::PUBLIC_COLUMNS . ' FROM users ORDER BY sort, id')->fetchAll();
        return ['accounts' => array_map([Auth::class, 'cast'], $rows)];
    }

    public function login(Request $r): array
    {
        return $this->auth->login($r->int('userId'), $r->str('pin'));
    }

    public function logout(Request $r): array
    {
        $this->auth->logout($r);
        return ['ok' => true];
    }

    public function me(Request $r): array
    {
        return ['user' => $this->auth->require($r)];
    }

    public function create(Request $r): array
    {
        $this->auth->requireAdmin($r);
        [$fields, $pin] = $this->validate($r, true);
        $max = (int) $this->pdo->query('SELECT COALESCE(MAX(sort), 0) FROM users')->fetchColumn();
        $this->pdo->prepare(
            'INSERT INTO users (name, role, avatar, color, age, pin_hash, sort, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([...array_values($fields), password_hash((string) $pin, PASSWORD_DEFAULT), $max + 1, time()]);
        return ['user' => $this->auth->publicUser((int) $this->pdo->lastInsertId())];
    }

    public function update(Request $r, array $p): array
    {
        $me = $this->auth->requireAdmin($r);
        $id = (int) $p['id'];
        $this->auth->publicUser($id);
        [$fields, $pin] = $this->validate($r, false, $id);
        if ($id === $me['id'] && $fields['role'] !== 'admin') {
            throw new HttpError(422, 'SELF_DEMOTE', 'Du kannst dir die Eltern-Rechte nicht selbst nehmen.');
        }
        $this->pdo->prepare('UPDATE users SET name = ?, role = ?, avatar = ?, color = ?, age = ? WHERE id = ?')
            ->execute([...array_values($fields), $id]);
        if ($pin !== null) {
            $this->pdo->prepare('UPDATE users SET pin_hash = ?, failed_attempts = 0, locked_until = 0 WHERE id = ?')
                ->execute([password_hash($pin, PASSWORD_DEFAULT), $id]);
        }
        return ['user' => $this->auth->publicUser($id)];
    }

    public function delete(Request $r, array $p): array
    {
        $me = $this->auth->requireAdmin($r);
        $id = (int) $p['id'];
        if ($id === $me['id']) {
            throw new HttpError(422, 'SELF_DELETE', 'Du kannst dein eigenes Konto nicht löschen.');
        }
        $this->pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
        return ['ok' => true];
    }

    /** @return array{0: array<string, mixed>, 1: ?string} */
    private function validate(Request $r, bool $pinRequired, int $id = 0): array
    {
        $name = mb_substr($r->str('name'), 0, 30);
        if ($name === '') {
            throw new HttpError(422, 'NAME_REQUIRED', 'Bitte einen Namen eingeben.');
        }
        $dupe = $this->pdo->prepare('SELECT COUNT(*) FROM users WHERE name = ? COLLATE NOCASE AND id <> ?');
        $dupe->execute([$name, $id]);
        if ((int) $dupe->fetchColumn() > 0) {
            throw new HttpError(422, 'NAME_TAKEN', 'Diesen Namen gibt es schon.');
        }
        $pin = $r->str('pin');
        if ($pin === '' && !$pinRequired) {
            $pin = null;
        } elseif (preg_match('/^\d{4}$/', $pin) !== 1) {
            throw new HttpError(422, 'PIN_INVALID', 'Die PIN muss genau 4 Ziffern haben.');
        }
        $color = $r->str('color', '#5b3cc4');
        $age = $r->int('age', 0);
        return [[
            'name' => $name,
            'role' => $r->str('role') === 'admin' ? 'admin' : 'kind',
            'avatar' => mb_substr($r->str('avatar', '🙂'), 0, 8) ?: '🙂',
            'color' => preg_match('/^#[0-9a-fA-F]{6}$/', $color) === 1 ? $color : '#5b3cc4',
            'age' => $age > 0 && $age < 120 ? $age : null,
        ], $pin];
    }
}
