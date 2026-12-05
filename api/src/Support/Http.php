<?php

declare(strict_types=1);

namespace Spiele\Support;

final class HttpError extends \RuntimeException
{
    public function __construct(public readonly int $status, public readonly string $errorCode, string $message)
    {
        parent::__construct($message);
    }
}

final class Request
{
    /** @param array<string, mixed> $body @param array<string, string> $query */
    public function __construct(
        public readonly string $method,
        public readonly string $path,
        public readonly array $body,
        public readonly array $query,
        public readonly ?string $token,
    ) {
    }

    public static function fromGlobals(): self
    {
        $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
        // Alles bis einschließlich "/api/" abschneiden: klappt lokal (/api/...) und unter /apps/spiele/api/...
        $pos = strpos($uri, '/api/');
        $path = $pos === false ? '' : substr($uri, $pos + 5);

        $raw = file_get_contents('php://input') ?: '';
        $body = $raw !== '' ? json_decode($raw, true) : [];

        return new self(
            strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET'),
            trim($path, '/'),
            is_array($body) ? $body : [],
            array_map('strval', $_GET),
            // Eigener Header statt Authorization: manche Hoster (FastCGI) verschlucken Authorization.
            $_SERVER['HTTP_X_AUTH_TOKEN'] ?? null,
        );
    }

    public function str(string $key, string $default = ''): string
    {
        $v = $this->body[$key] ?? $default;
        return is_scalar($v) ? trim((string) $v) : $default;
    }

    public function int(string $key, int $default = 0): int
    {
        $v = $this->body[$key] ?? $default;
        return is_numeric($v) ? (int) $v : $default;
    }
}

final class Json
{
    public static function send(mixed $data, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    public static function error(int $status, string $code, string $message): void
    {
        self::send(['error' => ['code' => $code, 'message' => $message]], $status);
    }
}

final class Router
{
    /** @var array<int, array{string, string, callable}> */
    private array $routes = [];

    public function add(string $method, string $pattern, callable $handler): void
    {
        $regex = '#^' . preg_replace('#\{(\w+)\}#', '(?P<$1>[^/]+)', $pattern) . '$#';
        $this->routes[] = [$method, $regex, $handler];
    }

    public function dispatch(Request $request): void
    {
        $pathMatched = false;
        foreach ($this->routes as [$method, $regex, $handler]) {
            if (preg_match($regex, $request->path, $m) !== 1) {
                continue;
            }
            $pathMatched = true;
            if ($method !== $request->method) {
                continue;
            }
            $params = array_filter($m, 'is_string', ARRAY_FILTER_USE_KEY);
            $result = $handler($request, $params);
            Json::send($result ?? ['ok' => true]);
            return;
        }
        throw $pathMatched
            ? new HttpError(405, 'METHOD_NOT_ALLOWED', 'Methode nicht erlaubt.')
            : new HttpError(404, 'NOT_FOUND', 'Unbekannter Endpunkt.');
    }
}
