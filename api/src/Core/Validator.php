<?php

declare(strict_types=1);

namespace Spiele\Core;

/** Kleine Prüf-Helfer: liefern saubere Werte oder werfen einen 422-Fehler mit deutscher Meldung. */
final class Validator
{
    public static function text(Request $r, string $key, int $max, string $message, bool $required = true): string
    {
        $value = $r->input($key, '');
        $value = is_scalar($value) ? trim((string) $value) : '';
        $value = preg_replace('/[\x00-\x1F\x7F]/u', '', $value) ?? '';
        if ($required && $value === '') {
            throw HttpException::badRequest(strtoupper($key) . '_REQUIRED', $message);
        }
        return mb_substr($value, 0, $max);
    }

    public static function int(Request $r, string $key, int $min, int $max, ?int $default = null): ?int
    {
        $value = $r->input($key);
        if ($value === null || $value === '') {
            return $default;
        }
        if (!is_numeric($value) || (int) $value < $min || (int) $value > $max) {
            throw HttpException::badRequest(strtoupper($key) . '_INVALID', "Ungültiger Wert für {$key}.");
        }
        return (int) $value;
    }

    public static function pin(Request $r, string $key = 'pin', bool $required = true): ?string
    {
        $value = $r->input($key);
        if (($value === null || $value === '') && !$required) {
            return null;
        }
        $value = is_scalar($value) ? (string) $value : '';
        if (preg_match('/^\d{4}$/', $value) !== 1) {
            throw HttpException::badRequest('PIN_INVALID', 'Die PIN muss genau 4 Ziffern haben.');
        }
        return $value;
    }

    /** @param string[] $allowed */
    public static function oneOf(Request $r, string $key, array $allowed, string $default): string
    {
        $value = $r->input($key, $default);
        return is_string($value) && in_array($value, $allowed, true) ? $value : $default;
    }

    public static function color(Request $r, string $key, string $default): string
    {
        $value = $r->input($key, $default);
        return is_string($value) && preg_match('/^#[0-9a-fA-F]{6}$/', $value) === 1 ? strtolower($value) : $default;
    }

    public static function id(Request $r, string $param): int
    {
        $value = $r->param($param);
        if (preg_match('/^\d{1,9}$/', $value) !== 1) {
            throw HttpException::notFound('NOT_FOUND', 'Nicht gefunden.');
        }
        return (int) $value;
    }

    /** @return string[] */
    public static function stringList(Request $r, string $key, int $maxItems, int $maxLength): array
    {
        $list = $r->input($key, []);
        if (!is_array($list)) {
            return [];
        }
        $clean = array_values(array_filter($list, static fn ($v) => is_string($v) && $v !== '' && mb_strlen($v) <= $maxLength));
        return array_slice(array_values(array_unique($clean)), 0, $maxItems);
    }
}
