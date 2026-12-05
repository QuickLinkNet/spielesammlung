<?php

declare(strict_types=1);

namespace Spiele\Repositories;

use PDO;

/** Einfache Schlüssel/Wert-Einstellungen, als JSON gespeichert. */
final class SettingRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function get(string $key, mixed $default = null): mixed
    {
        $stmt = $this->pdo->prepare('SELECT value FROM settings WHERE key = ?');
        $stmt->execute([$key]);
        $value = $stmt->fetchColumn();
        return $value === false ? $default : json_decode((string) $value, true);
    }

    public function set(string $key, mixed $value): void
    {
        // Kein UPSERT (SQLite 3.7): ersetzen per DELETE + INSERT.
        $this->pdo->prepare('DELETE FROM settings WHERE key = ?')->execute([$key]);
        $this->pdo->prepare('INSERT INTO settings (key, value) VALUES (?, ?)')
            ->execute([$key, json_encode($value, JSON_UNESCAPED_UNICODE)]);
    }
}
