<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Core\HttpException;

/** Memory-Regeln für Online-Räume: 2–4 Spieler, wer ein Paar findet, ist nochmal dran. */
final class MemoryEngine implements GameEngine
{
    public const SHOW_MATCH = 0.9;
    public const SHOW_MISS = 1.6;
    private const MIN_PAIRS = 2;
    private const MAX_PAIRS = 20;

    public function id(): string
    {
        return 'memory';
    }

    public function normalizeOptions(array $input): array
    {
        $faces = is_array($input['faces'] ?? null) ? $input['faces'] : [];
        $faces = array_values(array_unique(array_filter(
            $faces,
            static fn ($f) => is_string($f) && $f !== '' && mb_strlen($f) <= 8,
        )));
        $pairs = is_numeric($input['pairs'] ?? null) ? (int) $input['pairs'] : 0;
        if ($pairs < self::MIN_PAIRS || $pairs > self::MAX_PAIRS || $pairs > count($faces)) {
            throw HttpException::badRequest('OPTIONS', 'Ungültige Spieleinstellungen.');
        }
        $label = is_string($input['deckLabel'] ?? null) ? mb_substr(trim($input['deckLabel']), 0, 20) : '';
        return ['faces' => array_slice($faces, 0, 40), 'pairs' => $pairs, 'deckLabel' => $label];
    }

    public function start(array $options, array $order): array
    {
        $faces = $options['faces'];
        shuffle($faces);
        $picked = array_slice($faces, 0, (int) $options['pairs']);
        $deck = [...$picked, ...$picked];
        shuffle($deck);
        return [
            'cards' => array_map(static fn (string $f) => ['face' => $f, 'matchedBy' => null], $deck),
            'open' => [],
            'order' => array_values(array_map('intval', $order)),
            'turn' => 0,
            'moves' => 0,
            'resolveAt' => null,
            'finished' => false,
        ];
    }

    public function act(array &$state, int $userId, array $action, float $now): void
    {
        $this->tick($state, $now);
        $index = is_numeric($action['index'] ?? null) ? (int) $action['index'] : -1;
        if ($state['finished']) {
            throw HttpException::conflict('FINISHED', 'Das Spiel ist schon vorbei.');
        }
        if ($state['order'][$state['turn']] !== $userId) {
            throw HttpException::conflict('NOT_YOUR_TURN', 'Du bist gerade nicht dran.');
        }
        if (!isset($state['cards'][$index]) || $state['cards'][$index]['matchedBy'] !== null
            || in_array($index, $state['open'], true) || count($state['open']) >= 2) {
            throw HttpException::conflict('INVALID_CARD', 'Diese Karte geht gerade nicht.');
        }
        $state['open'][] = $index;
        if (count($state['open']) === 2) {
            $state['moves']++;
            [$a, $b] = $state['open'];
            $match = $state['cards'][$a]['face'] === $state['cards'][$b]['face'];
            $state['resolveAt'] = $now + ($match ? self::SHOW_MATCH : self::SHOW_MISS);
        }
    }

    public function needsTick(array $state, float $now): bool
    {
        return count($state['open']) === 2 && $state['resolveAt'] !== null && $now >= $state['resolveAt'];
    }

    public function tick(array &$state, float $now): bool
    {
        if (!$this->needsTick($state, $now)) {
            return false;
        }
        [$a, $b] = $state['open'];
        if ($state['cards'][$a]['face'] === $state['cards'][$b]['face']) {
            $owner = $state['order'][$state['turn']];
            $state['cards'][$a]['matchedBy'] = $owner;
            $state['cards'][$b]['matchedBy'] = $owner;
        } else {
            $state['turn'] = ($state['turn'] + 1) % count($state['order']);
        }
        $state['open'] = [];
        $state['resolveAt'] = null;
        $state['finished'] = !in_array(null, array_column($state['cards'], 'matchedBy'), true);
        return true;
    }

    public function isFinished(array $state): bool
    {
        return (bool) $state['finished'];
    }

    public function players(array $state): array
    {
        return $state['order'];
    }

    /** @return array<int, int> Paare je Spieler */
    public function scores(array $state): array
    {
        $cards = array_fill_keys($state['order'], 0);
        foreach ($state['cards'] as $c) {
            if ($c['matchedBy'] !== null && isset($cards[$c['matchedBy']])) {
                $cards[$c['matchedBy']]++;
            }
        }
        return array_map(static fn (int $n) => intdiv($n, 2), $cards);
    }

    public function results(array $state): array
    {
        $scores = $this->scores($state);
        $best = max($scores);
        return array_map(
            static fn (int $id) => ['userId' => $id, 'score' => $scores[$id], 'won' => $scores[$id] === $best],
            $state['order'],
        );
    }

    public function view(array $state): array
    {
        $cards = [];
        foreach ($state['cards'] as $i => $c) {
            $visible = $c['matchedBy'] !== null || in_array($i, $state['open'], true);
            $cards[] = ['face' => $visible ? $c['face'] : null, 'matchedBy' => $c['matchedBy']];
        }
        return [
            'cards' => $cards,
            'open' => $state['open'],
            'turnUserId' => $state['order'][$state['turn']],
            'moves' => $state['moves'],
            'scores' => (object) $this->scores($state),
            'finished' => $state['finished'],
        ];
    }
}
