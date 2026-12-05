<?php

declare(strict_types=1);

namespace Spiele\Support;

/**
 * Liest api/.env (optional) und liefert die Konfiguration.
 * Ohne .env laufen sinnvolle Standardwerte – ideal zum schnellen Selbsthosten.
 */
final class Config
{
    /** @return array<string, mixed> */
    public static function load(string $apiDir): array
    {
        $env = self::readEnv($apiDir . '/.env');
        $get = static fn (string $key, string $default): string => $env[$key] ?? (getenv($key) ?: $default);

        $resolve = static function (string $path) use ($apiDir): string {
            return str_starts_with($path, '/') || preg_match('/^[A-Za-z]:[\\\\\/]/', $path) === 1
                ? $path
                : $apiDir . '/' . $path;
        };

        return [
            'api_dir' => $apiDir,
            'db_path' => $resolve($get('DB_PATH', 'storage/spiele.sqlite')),
            'log_dir' => $resolve($get('LOG_DIR', 'storage/logs')),
            'accounts_file' => $resolve($get('ACCOUNTS_FILE', 'config/accounts.json')),
            'session_days' => (int) $get('SESSION_DAYS', '365'),
            'debug' => $get('APP_DEBUG', 'false') === 'true',
            'timezone' => $get('APP_TIMEZONE', 'Europe/Berlin'),
        ];
    }

    /** @return array<string, string> */
    private static function readEnv(string $file): array
    {
        if (!is_file($file)) {
            return [];
        }
        $values = [];
        foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
                continue;
            }
            [$key, $value] = array_map('trim', explode('=', $line, 2));
            $values[$key] = trim($value, "\"'");
        }
        return $values;
    }
}
