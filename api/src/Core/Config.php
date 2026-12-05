<?php

declare(strict_types=1);

namespace Spiele\Core;

/**
 * Konfiguration aus api/.env (optional) mit sinnvollen Standardwerten.
 * Ohne .env läuft alles sofort – ideal zum schnellen Selbsthosten.
 */
final class Config
{
    /** @param array<string, mixed> $values */
    private function __construct(private readonly array $values)
    {
    }

    public static function load(string $apiDir): self
    {
        $env = self::readEnv($apiDir . '/.env');
        $get = static fn (string $key, string $default): string => $env[$key] ?? (getenv($key) ?: $default);
        $path = static fn (string $p): string => self::isAbsolute($p) ? $p : $apiDir . '/' . $p;

        return new self([
            'api_dir' => $apiDir,
            'db_path' => $path($get('DB_PATH', 'storage/spiele.sqlite')),
            'log_dir' => $path($get('LOG_DIR', 'storage/logs')),
            'accounts_file' => $path($get('ACCOUNTS_FILE', 'config/accounts.json')),
            'session_days' => max(1, (int) $get('SESSION_DAYS', '365')),
            'debug' => $get('APP_DEBUG', 'false') === 'true',
            'timezone' => $get('APP_TIMEZONE', 'Europe/Berlin'),
        ]);
    }

    /** Für Tests: Werte gezielt überschreiben. @param array<string, mixed> $overrides */
    public function with(array $overrides): self
    {
        return new self([...$this->values, ...$overrides]);
    }

    public function string(string $key): string
    {
        return (string) $this->values[$key];
    }

    public function int(string $key): int
    {
        return (int) $this->values[$key];
    }

    public function bool(string $key): bool
    {
        return (bool) $this->values[$key];
    }

    private static function isAbsolute(string $path): bool
    {
        return str_starts_with($path, '/') || preg_match('/^[A-Za-z]:[\\\\\/]/', $path) === 1;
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
