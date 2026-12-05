<?php

declare(strict_types=1);

namespace Spiele\Core;

use PDO;
use Throwable;

/**
 * SQLite-Verbindung, selbstständige Migrationen und Transaktionen.
 * Achtung: Der Live-Server hat SQLite 3.7 – kein UPSERT, RETURNING, JSON1, keine Window-Functions/CTEs.
 * api/tests/run.php prüft alle SQL-Texte darauf.
 */
final class Database
{
    public static function connect(string $path): PDO
    {
        if ($path !== ':memory:') {
            $dir = dirname($path);
            if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
                throw new \RuntimeException('Datenbank-Ordner kann nicht angelegt werden: ' . $dir);
            }
        }
        $pdo = new PDO('sqlite:' . $path);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->setAttribute(PDO::ATTR_TIMEOUT, 5);
        $pdo->exec('PRAGMA foreign_keys = ON');
        return $pdo;
    }

    public static function migrate(PDO $pdo, string $migrationsDir): void
    {
        $pdo->exec('CREATE TABLE IF NOT EXISTS schema_migrations (filename TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)');
        $applied = $pdo->query('SELECT filename FROM schema_migrations')->fetchAll(PDO::FETCH_COLUMN);

        $files = glob($migrationsDir . '/*.sql') ?: [];
        sort($files);
        foreach ($files as $file) {
            $name = basename($file);
            if (in_array($name, $applied, true)) {
                continue;
            }
            self::transaction($pdo, static function () use ($pdo, $file, $name): void {
                $pdo->exec((string) file_get_contents($file));
                $pdo->prepare('INSERT INTO schema_migrations (filename, applied_at) VALUES (?, ?)')->execute([$name, time()]);
            });
        }
    }

    /**
     * Transaktion mit sofortiger Schreibsperre (BEGIN IMMEDIATE), damit gleichzeitige
     * Spielzüge sauber nacheinander laufen. Verschachtelte Aufrufe laufen in der äußeren mit.
     *
     * @template T
     * @param callable(): T $fn
     * @return T
     */
    public static function transaction(PDO $pdo, callable $fn): mixed
    {
        if ($pdo->inTransaction()) {
            return $fn();
        }
        $pdo->exec('BEGIN IMMEDIATE');
        try {
            $result = $fn();
            $pdo->exec('COMMIT');
            return $result;
        } catch (Throwable $e) {
            $pdo->exec('ROLLBACK');
            throw $e;
        }
    }
}
