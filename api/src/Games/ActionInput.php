<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Core\HttpException;

/** Zahlen aus einer Spielaktion sicher lesen – alles andere ist ein ungültiger Zug (422). */
final class ActionInput
{
    /** Ganzzahl in [0, max). @param array<string, mixed> $action */
    public static function index(array $action, string $key, int $max, string $message = 'Dieses Feld gibt es nicht.'): int
    {
        $value = $action[$key] ?? null;
        if (!is_int($value) || $value < 0 || $value >= $max) {
            throw HttpException::badRequest('INVALID_MOVE', $message);
        }
        return $value;
    }

    /** Genau $count verschiedene Ganzzahlen in [0, max), aufsteigend. @param array<string, mixed> $action @return int[] */
    public static function distinct(array $action, string $key, int $count, int $max, string $message): array
    {
        $values = $action[$key] ?? null;
        $out = is_array($values) ? array_values($values) : [];
        $valid = count($out) === $count && count(array_unique($out, SORT_REGULAR)) === $count;
        foreach ($out as $v) {
            $valid = $valid && is_int($v) && $v >= 0 && $v < $max;
        }
        if (!$valid) {
            throw HttpException::badRequest('INVALID_MOVE', $message);
        }
        sort($out);
        return $out;
    }
}
