<?php

declare(strict_types=1);

namespace Spiele\Core;

final class Request
{
    public const MAX_BODY_BYTES = 65536;

    /**
     * @param array<string, mixed> $body
     * @param array<string, string> $query
     * @param array<string, string> $params Pfad-Parameter aus der Route
     */
    public function __construct(
        public readonly string $method,
        public readonly string $path,
        public readonly array $body = [],
        public readonly array $query = [],
        public readonly ?string $token = null,
        public readonly string $ip = '0.0.0.0',
        public readonly array $params = [],
    ) {
    }

    public static function fromGlobals(): self
    {
        $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
        // Alles bis einschließlich "/api/" abschneiden: klappt lokal (/api/...) und in jedem Unterordner.
        $pos = strpos($uri, '/api/');
        $path = $pos === false ? '' : substr($uri, $pos + 5);

        $raw = (string) file_get_contents('php://input', false, null, 0, self::MAX_BODY_BYTES + 1);
        if (strlen($raw) > self::MAX_BODY_BYTES) {
            throw new HttpException(413, 'TOO_LARGE', 'Anfrage ist zu groß.');
        }
        $body = [];
        if ($raw !== '') {
            $body = json_decode($raw, true);
            if (!is_array($body)) {
                throw HttpException::badRequest('INVALID_JSON', 'Ungültige Anfrage.');
            }
        }

        return new self(
            strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET'),
            trim($path, '/'),
            $body,
            array_map('strval', array_filter($_GET, 'is_scalar')),
            // Eigener Header statt Authorization: manche Hoster (FastCGI) verschlucken Authorization.
            isset($_SERVER['HTTP_X_AUTH_TOKEN']) ? (string) $_SERVER['HTTP_X_AUTH_TOKEN'] : null,
            (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'),
        );
    }

    /** @param array<string, string> $params */
    public function withParams(array $params): self
    {
        return new self($this->method, $this->path, $this->body, $this->query, $this->token, $this->ip, $params);
    }

    public function param(string $key): string
    {
        return $this->params[$key] ?? '';
    }

    public function input(string $key, mixed $default = null): mixed
    {
        return $this->body[$key] ?? $default;
    }
}
