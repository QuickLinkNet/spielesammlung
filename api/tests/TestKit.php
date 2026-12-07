<?php

declare(strict_types=1);

use Spiele\Core\App;
use Spiele\Core\Request;

/** Mini-Testwerkzeug: ruft die App direkt auf (ohne HTTP) und zählt Treffer. */
final class TestKit
{
    private static int $passed = 0;
    private static int $failed = 0;

    public function __construct(private readonly App $app)
    {
    }

    public function section(string $title): void
    {
        echo "\n== {$title} ==\n";
    }

    /** @return array<string, mixed> */
    public function raw(string $method, string $path, ?array $body = null, ?string $token = null, string $ip = '127.0.0.1'): array
    {
        $res = $this->app->handle(new Request($method, $path, $body ?? [], [], $token, $ip));
        return ['status' => $res->status, 'data' => $res->data];
    }

    /** Erfolgreicher Aufruf erwartet; Fehler werden als Exception mit Status geworfen. */
    public function call(string $method, string $path, ?array $body = null, ?string $token = null, string $ip = '127.0.0.1'): array
    {
        $res = $this->raw($method, $path, $body, $token, $ip);
        if ($res['status'] >= 400) {
            throw new RuntimeException((string) $res['status'] . ' ' . json_encode($res['data'], JSON_UNESCAPED_UNICODE), $res['status']);
        }
        return json_decode(json_encode($res['data']), true);
    }

    public function expect(string $name, bool $ok): void
    {
        $ok ? self::$passed++ : self::$failed++;
        echo ($ok ? '  ✓ ' : '  ✗ ') . $name . "\n";
    }

    public function expectError(string $name, int $status, callable $fn): void
    {
        try {
            $fn();
            $this->expect("{$name} (kein Fehler, erwartet {$status})", false);
        } catch (RuntimeException $e) {
            // Engines direkt getestet werfen HttpException (Status als Feld), die App liefert den Code.
            $ok = ($e instanceof \Spiele\Core\HttpException ? $e->status : $e->getCode()) === $status;
            $this->expect($ok ? $name : "{$name} (bekam {$e->getMessage()})", $ok);
        }
    }

    /** Verbotene SQL-Features für SQLite 3.7 in allen Quell- und Migrationsdateien suchen. @param string[] $dirs */
    public function sqlCompat(array $dirs): void
    {
        $patterns = [
            'UPSERT / ON CONFLICT DO' => '/ON\s+CONFLICT\s*\([^)]*\)\s*DO|ON\s+CONFLICT\s+DO/i',
            'RETURNING' => '/\bRETURNING\b/i',
            'JSON-Funktionen' => '/\bjson_(each|extract|object|array|group|set|insert|tree)\s*\(/i',
            'Window-Functions' => '/\bOVER\s*\(/i',
            'CTE (WITH … AS)' => '/^\s*WITH\s+\w+\s+AS\s*\(/im',
            'Partielle Indizes' => '/CREATE\s+(UNIQUE\s+)?INDEX[^;]*\bWHERE\b/i',
        ];
        $hits = [];
        foreach ($dirs as $dir) {
            $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS));
            foreach ($it as $file) {
                if (!preg_match('/\.(php|sql)$/', $file->getFilename())) {
                    continue;
                }
                $code = self::withoutComments((string) file_get_contents($file->getPathname()), $file->getFilename());
                foreach ($patterns as $label => $regex) {
                    if (preg_match($regex, $code) === 1) {
                        $hits[] = basename($file->getPathname()) . ": {$label}";
                    }
                }
            }
        }
        $this->expect('keine SQL-Features jenseits von SQLite 3.7' . ($hits ? ' → ' . implode(', ', $hits) : ''), $hits === []);
    }

    /** Kommentare entfernen, damit nur echter Code/SQL geprüft wird. */
    private static function withoutComments(string $code, string $filename): string
    {
        if (str_ends_with($filename, '.sql')) {
            return (string) preg_replace('/--[^\n]*/', '', $code);
        }
        $out = '';
        foreach (token_get_all($code) as $token) {
            if (is_array($token) && in_array($token[0], [T_COMMENT, T_DOC_COMMENT], true)) {
                continue;
            }
            $out .= is_array($token) ? $token[1] : $token;
        }
        return $out;
    }

    /** Spielt ein Online-Memory mit Wissen aus der DB zu Ende (inkl. absichtlicher Fehlgriffe). */
    public function playMemory(string $code, array $tokens, string $dbPath): array
    {
        $pdo = new PDO('sqlite:' . $dbPath);
        $first = array_values($tokens)[0];
        for ($guard = 0; $guard < 200; $guard++) {
            $room = $this->call('GET', "rooms/{$code}", null, $first)['room'];
            if ($room['status'] !== 'playing') {
                return $room;
            }
            $g = $room['game'];
            if (count($g['open']) === 2) {
                usleep(250000);
                continue;
            }
            $state = json_decode((string) $pdo->query("SELECT state FROM rooms WHERE code = '{$code}'")->fetchColumn(), true);
            $hidden = array_keys(array_filter($state['cards'], static fn ($c) => $c['matchedBy'] === null));
            $a = $hidden[0];
            $pair = null;
            $miss = null;
            foreach ($hidden as $h) {
                if ($h === $a) {
                    continue;
                }
                $state['cards'][$h]['face'] === $state['cards'][$a]['face'] ? $pair = $h : $miss ??= $h;
            }
            $b = ($guard % 3 === 1 && $miss !== null) ? $miss : $pair;
            $token = $tokens[$g['turnUserId']];
            $this->call('POST', "rooms/{$code}/act", ['index' => $a], $token);
            $this->call('POST', "rooms/{$code}/act", ['index' => $b], $token);
        }
        return $this->call('GET', "rooms/{$code}", null, $first)['room'];
    }

    public static function finish(string $tmp): int
    {
        foreach (glob($tmp . '/{,logs/}*', GLOB_BRACE) ?: [] as $f) {
            is_file($f) && @unlink($f);
        }
        @rmdir($tmp . '/logs');
        @rmdir($tmp);
        echo "\n" . self::$passed . ' ok, ' . self::$failed . " fehlgeschlagen\n";
        return self::$failed === 0 ? 0 : 1;
    }
}
