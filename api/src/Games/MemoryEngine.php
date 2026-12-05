<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Support\HttpError;

/**
 * Memory-Regeln für Online-Räume. Der Server ist die Wahrheit: er mischt,
 * prüft Züge und verrät Kartenbilder erst, wenn sie aufgedeckt sind.
 */
final class MemoryEngine
{
    private const SHOW_MATCH = 0.9;
    private const SHOW_MISS = 1.6;

    /** @param string[] $faces @param int[] $order @return array<string, mixed> */
    public static function create(array $faces, int $pairs, array $order): array
    {
        shuffle($faces);
        $picked = array_slice($faces, 0, $pairs);
        $deck = [...$picked, ...$picked];
        shuffle($deck);
        return [
            'cards' => array_map(static fn (string $f) => ['face' => $f, 'matchedBy' => null], $deck),
            'open' => [],
            'order' => array_values($order),
            'turn' => 0,
            'moves' => 0,
            'resolveAt' => null,
            'finished' => false,
        ];
    }

    /** Offene Karten nach der Anzeigezeit auflösen. Liefert true, wenn sich etwas geändert hat. */
    public static function resolve(array &$s, float $now): bool
    {
        if (count($s['open']) !== 2 || $s['resolveAt'] === null || $now < $s['resolveAt']) {
            return false;
        }
        [$a, $b] = $s['open'];
        if ($s['cards'][$a]['face'] === $s['cards'][$b]['face']) {
            $owner = $s['order'][$s['turn']];
            $s['cards'][$a]['matchedBy'] = $owner;
            $s['cards'][$b]['matchedBy'] = $owner;
        } else {
            $s['turn'] = ($s['turn'] + 1) % count($s['order']);
        }
        $s['open'] = [];
        $s['resolveAt'] = null;
        $s['finished'] = !in_array(null, array_column($s['cards'], 'matchedBy'), true);
        return true;
    }

    public static function flip(array &$s, int $userId, int $index, float $now): void
    {
        self::resolve($s, $now);
        if ($s['finished']) {
            throw new HttpError(409, 'FINISHED', 'Das Spiel ist schon vorbei.');
        }
        if ($s['order'][$s['turn']] !== $userId) {
            throw new HttpError(409, 'NOT_YOUR_TURN', 'Du bist gerade nicht dran.');
        }
        if (!isset($s['cards'][$index]) || $s['cards'][$index]['matchedBy'] !== null
            || in_array($index, $s['open'], true) || count($s['open']) >= 2) {
            throw new HttpError(409, 'INVALID_CARD', 'Diese Karte geht gerade nicht.');
        }
        $s['open'][] = $index;
        if (count($s['open']) === 2) {
            $s['moves']++;
            [$a, $b] = $s['open'];
            $match = $s['cards'][$a]['face'] === $s['cards'][$b]['face'];
            $s['resolveAt'] = $now + ($match ? self::SHOW_MATCH : self::SHOW_MISS);
        }
    }

    /** @return array<int, int> Paare je Spieler */
    public static function scores(array $s): array
    {
        $scores = array_fill_keys($s['order'], 0);
        foreach ($s['cards'] as $c) {
            if ($c['matchedBy'] !== null) {
                $scores[$c['matchedBy']] += 0.5;
            }
        }
        return array_map('intval', $scores);
    }

    /** Sicht für die Tablets: verdeckte Karten ohne Bild. */
    public static function view(array $s): array
    {
        $cards = [];
        foreach ($s['cards'] as $i => $c) {
            $visible = $c['matchedBy'] !== null || in_array($i, $s['open'], true);
            $cards[] = ['face' => $visible ? $c['face'] : null, 'matchedBy' => $c['matchedBy']];
        }
        $scores = self::scores($s);
        return [
            'cards' => $cards,
            'open' => $s['open'],
            'turnUserId' => $s['order'][$s['turn']],
            'moves' => $s['moves'],
            'scores' => (object) array_map('intval', $scores),
            'finished' => $s['finished'],
        ];
    }
}
