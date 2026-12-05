<?php

declare(strict_types=1);

namespace Spiele\Database;

use PDO;
use RuntimeException;

/**
 * Legt beim allerersten Start die Konten aus config/accounts.json an.
 * Danach werden Konten nur noch im Admin-Bereich gepflegt (die Datei wird nicht erneut gelesen).
 */
final class AccountSeeder
{
    public function __construct(private readonly PDO $pdo, private readonly string $file)
    {
    }

    public function seedIfEmpty(): void
    {
        if ((int) $this->pdo->query('SELECT COUNT(*) FROM users')->fetchColumn() > 0) {
            return;
        }
        if (!is_file($this->file)) {
            return; // Frontend zeigt dann den Einrichtungs-Hinweis.
        }
        $data = json_decode((string) file_get_contents($this->file), true);
        $accounts = is_array($data) ? ($data['accounts'] ?? []) : [];
        if (!is_array($accounts) || $accounts === []) {
            throw new RuntimeException('accounts.json enthält keine Konten.');
        }

        $insert = $this->pdo->prepare(
            'INSERT INTO users (name, role, avatar, color, age, pin_hash, sort, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        foreach (array_values($accounts) as $i => $a) {
            $pin = (string) ($a['pin'] ?? '');
            if (preg_match('/^\d{4}$/', $pin) !== 1) {
                throw new RuntimeException('Jede PIN in accounts.json muss genau 4 Ziffern haben.');
            }
            $insert->execute([
                trim((string) ($a['name'] ?? 'Spieler ' . ($i + 1))),
                ($a['role'] ?? 'kind') === 'admin' ? 'admin' : 'kind',
                (string) ($a['avatar'] ?? '🙂'),
                (string) ($a['color'] ?? '#5b3cc4'),
                isset($a['age']) ? (int) $a['age'] : null,
                password_hash($pin, PASSWORD_DEFAULT),
                $i,
                time(),
            ]);
        }
    }
}
