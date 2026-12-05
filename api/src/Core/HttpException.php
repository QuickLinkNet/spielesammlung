<?php

declare(strict_types=1);

namespace Spiele\Core;

use RuntimeException;

/** Fachlicher Fehler, der als JSON mit Status + Code beim Client ankommt. */
final class HttpException extends RuntimeException
{
    public function __construct(public readonly int $status, public readonly string $errorCode, string $message)
    {
        parent::__construct($message);
    }

    public static function badRequest(string $code, string $message): self
    {
        return new self(422, $code, $message);
    }

    public static function unauthorized(): self
    {
        return new self(401, 'UNAUTHENTICATED', 'Bitte anmelden.');
    }

    public static function forbidden(string $message = 'Nur für Eltern.'): self
    {
        return new self(403, 'FORBIDDEN', $message);
    }

    public static function notFound(string $code, string $message): self
    {
        return new self(404, $code, $message);
    }

    public static function conflict(string $code, string $message): self
    {
        return new self(409, $code, $message);
    }
}
