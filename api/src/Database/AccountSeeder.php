<?php

declare(strict_types=1);

namespace Spiele\Database;

use RuntimeException;
use Spiele\Models\User;
use Spiele\Repositories\UserRepository;

/**
 * Legt beim allerersten Start die Konten aus config/accounts.json an.
 * Danach werden Konten nur noch in der Verwaltung gepflegt – die Datei wird nicht erneut gelesen.
 */
final class AccountSeeder
{
    public function __construct(private readonly UserRepository $users, private readonly string $file)
    {
    }

    public function seedIfEmpty(): void
    {
        if ($this->users->count() > 0 || !is_file($this->file)) {
            return; // Ohne Datei zeigt das Frontend den Einrichtungs-Hinweis.
        }
        $data = json_decode((string) file_get_contents($this->file), true);
        $accounts = is_array($data) && is_array($data['accounts'] ?? null) ? $data['accounts'] : [];
        if ($accounts === []) {
            throw new RuntimeException('accounts.json enthält keine Konten.');
        }
        $hasAdmin = false;
        foreach ($accounts as $a) {
            $hasAdmin = $hasAdmin || ($a['role'] ?? '') === User::ROLE_ADMIN;
        }
        if (!$hasAdmin) {
            throw new RuntimeException('accounts.json braucht mindestens ein Konto mit "role": "admin".');
        }

        foreach (array_values($accounts) as $i => $a) {
            $pin = (string) ($a['pin'] ?? '');
            if (preg_match('/^\d{4}$/', $pin) !== 1) {
                throw new RuntimeException('Jede PIN in accounts.json muss genau 4 Ziffern haben.');
            }
            $color = (string) ($a['color'] ?? '');
            $this->users->create([
                'name' => mb_substr(trim((string) ($a['name'] ?? 'Spieler ' . ($i + 1))), 0, 30),
                'role' => ($a['role'] ?? '') === User::ROLE_ADMIN ? User::ROLE_ADMIN : User::ROLE_KID,
                'avatar' => mb_substr((string) ($a['avatar'] ?? '🙂'), 0, 8),
                'color' => preg_match('/^#[0-9a-fA-F]{6}$/', $color) === 1 ? strtolower($color) : '#5b3cc4',
                'age' => isset($a['age']) ? (int) $a['age'] : null,
            ], password_hash($pin, PASSWORD_DEFAULT));
        }
    }
}
